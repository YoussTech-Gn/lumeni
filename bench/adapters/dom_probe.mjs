// Bench adapter for dom_probe. Owner: probe agent. Contract: docs/CONTRACTS.md §7.
import { join } from "node:path";
import { pathToFileURL } from "node:url";

// Probe output (v1 or v2) -> flat [{ ruleOrCheck, locator }]. Union over viewports and states.
export function probeFindings(result) {
  const out = [];
  const sel = (rule) => String(rule).split(/\s*\{/)[0].trim();
  for (const e of result.evidence || []) {
    const c = e.candidates || {};
    for (const t of c.targetsUnder24 || []) out.push({ ruleOrCheck: "target-size", locator: t.selector });
    for (const t of c.targetsUnder24Spaced || []) out.push({ ruleOrCheck: "target-size-spaced", locator: t.selector });
    for (const t of c.contrastBelowRequired || []) out.push({ ruleOrCheck: "contrast", locator: t.selector });
    for (const t of c.placeholdersBelowRequired || []) out.push({ ruleOrCheck: "placeholder-contrast", locator: t.selector });
    for (const t of e.manualContrast || []) out.push({ ruleOrCheck: "manual-contrast", locator: t.selector });
    for (const r of e.measurements?.physicalCssRules || []) out.push({ ruleOrCheck: "physical-css", locator: sel(r) });
    for (const r of e.measurements?.physicalOffsets || []) out.push({ ruleOrCheck: "physical-offset", locator: sel(r) });
    // v2: one entry per state check, kind "state-check", ruleId = the CHECKS name, selector = the element.
    if (e.kind === "state-check" && e.ruleId) out.push({ ruleOrCheck: e.ruleId, locator: e.selector ?? "" });
  }
  return out;
}

export async function run(answers, { root }) {
  const mod = await import(pathToFileURL(join(root, "skills/lumeni/scripts/dom_probe.mjs")).href);
  const result = await mod.probe({ url: pathToFileURL(join(root, answers.fixture)).href, axe: false, ...(answers.probeArgs || {}) });
  return probeFindings(result);
}
