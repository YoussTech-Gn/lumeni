// Turns any envelope a Lumeni output tool may receive into a flat list of findings.
// Shared by to_sarif and lumeni_diff so both read the same things (docs/CONTRACTS.md §1a).
//
// Accepted inputs:
// - Lumeni 2.0 envelopes. `static`, `copy`, `state-check` and `axe` entries are findings as they are.
//   `dom-measurement` and `flow-capture` entries are raw measurements: their `candidates`, `axe` and
//   `measurements` are expanded into one finding per element, viewport and state.
// - Kinetia interrupt_probe 1.0 reports (`checks[]` with PASS / FAIL / SKIPPED / NOT_APPLICABLE).
//   FAIL becomes a measured finding; checks that did not pass or fail are listed in `limits`.
// - Lumeni 1.0 handoff manifests (`findings[]`), passed through unchanged.
import { fingerprint, normalizeLocation } from "./fingerprint.mjs";

const RAW_KINDS = new Set(["dom-measurement", "flow-capture"]);

// Probe checks carried inside a measurement entry, with their status from docs/CONTRACTS.md §6.
function expandMeasurement(e) {
  const out = [];
  const c = e.candidates || {};
  const m = e.measurements || {};
  const vp = e.viewport || null;
  const vpName = vp?.name || (vp ? `${vp.width}x${vp.height}` : "");
  const state = e.state || "initial";
  const push = (ruleId, status, selector, message, extra = {}) => {
    const sel = String(selector ?? "");
    out.push({
      kind: e.kind, ruleId, status, message, url: e.url, selector: sel, viewport: vp, state,
      ...(e.guardrail ? { guardrail: e.guardrail } : {}), ...extra,
      // Viewport and state are part of the identity: the same element can fail at 320 px and pass at 1440 px.
      fingerprint: fingerprint({ kind: e.kind, location: e.url || "", selector: `${sel}@${vpName}#${state}`, ruleId }),
      expandedFrom: e.id || null,
    });
  };
  for (const t of c.targetsUnder24 || []) push("probe:targets", "candidate", t.selector, `Target is ${t.width}x${t.height} CSS px with no 24 px spacing around it.`, { guardrail: "LUM-TOUCH-01", value: { width: t.width, height: t.height } });
  for (const x of c.contrastBelowRequired || []) push("probe:contrast", "measured", x.selector, `Text contrast is ${x.ratio}:1; ${x.required}:1 is required.`, { guardrail: "LUM-COLOR-01", value: { ratio: x.ratio, required: x.required } });
  for (const x of c.placeholdersBelowRequired || []) push("probe:placeholder-contrast", "measured", x.selector, `Placeholder contrast is ${x.ratio}:1; ${x.required}:1 is required.`, { guardrail: "LUM-COLOR-01", value: { ratio: x.ratio, required: x.required } });
  for (const x of e.manualContrast || []) push("probe:manual-contrast", "candidate", x.selector, `Contrast could not be computed (${x.reason}); check it by eye.`, { guardrail: "LUM-COLOR-01" });
  if (m.overflowsHorizontally) push("probe:overflow", "measured", "html", `Page scrolls horizontally (${m.scrollWidth} > ${m.clientWidth} CSS px).`);
  for (const r of m.physicalCssRules || []) push("probe:physical-css", "measured", r, "Physical left/right CSS rule on a right-to-left capable page.", { guardrail: "LUM-DIR-01" });
  for (const r of m.physicalOffsets || []) push("probe:physical-offset", "candidate", r, "Physical left/right offset on a right-to-left capable page.", { guardrail: "LUM-DIR-01" });
  // axe inside the probe uses the same rule IDs as merge_axe, so both runs match in lumeni_diff.
  for (const v of e.axe || []) for (const n of v.nodes || []) push(`axe:${v.rule}`, "measured", n.selector, v.help || v.rule, { impact: v.impact ?? null });
  return out;
}

function fromKinetia(report) {
  const findings = [];
  const limits = [...(report.limits || [])];
  const url = report.target || "";
  for (const c of report.checks || []) {
    const selector = String(c.evidence?.selector ?? "");
    if (c.status === "FAIL") {
      const ruleId = `kinetia:${c.id}`;
      findings.push({ kind: "state-check", status: "measured", ruleId, guardrail: "LUM-MOTION-01", message: `Kinetia check ${c.id} failed.`, url, selector,
        fingerprint: fingerprint({ kind: "state-check", location: url, selector, ruleId }) });
    } else if (c.status !== "PASS") limits.push(`Kinetia ${c.id} on ${selector || "page"}: ${c.status}.`);
  }
  return { findings, limits };
}

export function isKinetia(doc) {
  return Boolean(doc && Array.isArray(doc.checks) && !Array.isArray(doc.evidence) && /^kinetia/i.test(String(doc.tool || "")));
}

// Returns { findings, limits, scope, source } for one parsed JSON document.
export function normalize(doc) {
  if (!doc || typeof doc !== "object") return { findings: [], limits: [], scope: undefined, source: "unknown" };
  if (Array.isArray(doc.findings)) return { findings: doc.findings, limits: doc.limits || [], scope: doc.scope, source: "handoff" };
  if (isKinetia(doc)) return { ...fromKinetia(doc), scope: undefined, source: "kinetia" };
  const findings = [];
  for (const e of doc.evidence || []) {
    if (RAW_KINDS.has(e.kind)) findings.push(...expandMeasurement(e));
    else findings.push(e);
  }
  return { findings, limits: doc.limits || [], scope: doc.scope, source: "lumeni" };
}

// URLs that a probe run actually loaded, per viewport. lumeni_diff uses it to decide re-checks.
export function measuredPages(doc) {
  return (doc?.evidence || []).filter((e) => e.kind === "dom-measurement" && e.url).map((e) => ({ url: normalizeLocation(e.url), viewport: e.viewport || null }));
}
