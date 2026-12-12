#!/usr/bin/env node
// Deterministic bench: runs each Lumeni tool on its fixtures and compares the result with bench/answers/*.json.
// Usage: node bench/run_bench.mjs [--deterministic] [--tool all|probe|static|copy] [--out bench/results/<date>.json]
// Exit codes (shared with Provenia): 0 pass, 1 a measured expectation was missed or a mustNotReport entry was hit,
// 2 usage error, 3 a required dependency is missing (for example Playwright for the probe), 4 internal error.
//
// Adding a tool: write an adapter in ADAPTERS that takes an answers object and returns
// [{ ruleOrCheck, locator }] findings. Answers entries with "since" are pending until the tool implements them:
// they are reported but not gated.
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXIT = { OK: 0, FAIL: 1, USAGE: 2, MISSING_DEP: 3, INTERNAL: 4 };
const TOOL_ALIASES = { probe: "dom_probe", static: "static_audit", copy: "copy_lint" };

export function parseArgs(argv) {
  const a = { tool: "all", out: null, deterministic: false };
  for (let i = 0; i < argv.length; i++) {
    const x = argv[i];
    if (x === "--deterministic") a.deterministic = true;
    else if (x === "--tool") a.tool = argv[++i];
    else if (x === "--out") a.out = argv[++i];
    else throw Object.assign(new Error(`Unknown argument: ${x}`), { exit: EXIT.USAGE });
  }
  if (a.tool !== "all" && !TOOL_ALIASES[a.tool]) throw Object.assign(new Error(`--tool must be all, probe, static or copy`), { exit: EXIT.USAGE });
  return a;
}

// Probe v1/v2 entries -> flat findings. Union over viewports and states.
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
    // v2 state checks: { check, selector } in e.checks (dom_probe v2 fills this).
    for (const k of e.checks || []) out.push({ ruleOrCheck: k.check, locator: k.selector });
  }
  return out;
}

// "*" matches anything; otherwise the locator must appear in the reported selector.
export const matches = (finding, want) => finding.ruleOrCheck === want.ruleOrCheck && (want.locator === "*" || finding.locator === want.locator || finding.locator.includes(want.locator));

export function score(answers, findings) {
  const expected = answers.expected || [];
  const gated = expected.filter((x) => !x.since);
  const pending = expected.filter((x) => x.since);
  const hits = gated.filter((w) => findings.some((f) => matches(f, w)));
  const missed = gated.filter((w) => !findings.some((f) => matches(f, w)));
  const pendingFound = pending.filter((w) => findings.some((f) => matches(f, w)));
  const forbidden = (answers.mustNotReport || []).flatMap((w) => findings.filter((f) => matches(f, w)).map((f) => ({ ...f, rule: w })));
  return {
    fixture: answers.fixture, tool: answers.tool,
    recall: gated.length ? hits.length / gated.length : 1,
    missed, falsePositives: forbidden, pending: pending.map((p) => ({ ...p, found: pendingFound.includes(p) })),
    pass: missed.length === 0 && forbidden.length === 0,
  };
}

const ADAPTERS = {
  async dom_probe(answers) {
    const mod = await import(pathToFileURL(join(root, PROBE_PATH)).href);
    const result = await mod.probe({ url: pathToFileURL(join(root, answers.fixture)).href, axe: false, ...(answers.probeArgs || {}) });
    return probeFindings(result);
  },
};
// Moves to skills/lumeni/scripts/dom_probe.mjs in Phase 2.
const PROBE_PATH = "scripts/dom_probe.mjs";

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const want = args.tool === "all" ? null : TOOL_ALIASES[args.tool];
  const dir = join(root, "bench/answers");
  const all = readdirSync(dir).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(join(dir, f), "utf8")));
  const results = [];
  for (const answers of all) {
    if (want && answers.tool !== want) continue;
    const adapter = ADAPTERS[answers.tool];
    if (!adapter) { results.push({ fixture: answers.fixture, tool: answers.tool, skipped: "no adapter yet" }); continue; }
    results.push(score(answers, await adapter(answers)));
  }
  const report = { generatedAt: new Date().toISOString(), deterministic: args.deterministic, results };
  const lines = results.map((r) => r.skipped ? `SKIP ${r.tool} ${r.fixture}: ${r.skipped}` :
    `${r.pass ? "PASS" : "FAIL"} ${r.tool} ${r.fixture} recall=${r.recall.toFixed(2)} fp=${r.falsePositives.length} pending=${r.pending.length}` +
    r.missed.map((m) => `\n  missed ${m.ruleOrCheck} ${m.locator}`).join("") +
    r.falsePositives.map((f) => `\n  false positive ${f.ruleOrCheck} ${f.locator}`).join(""));
  console.log(lines.join("\n"));
  if (args.out) { mkdirSync(dirname(resolve(args.out)), { recursive: true }); writeFileSync(args.out, JSON.stringify(report, null, 2) + "\n"); }
  process.exitCode = results.some((r) => r.pass === false) ? EXIT.FAIL : EXIT.OK;
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) {
  main().catch((e) => {
    console.error(String(e.message || e));
    process.exitCode = e.exit ?? (String(e.message).startsWith("MISSING_DEP") ? EXIT.MISSING_DEP : EXIT.INTERNAL);
  });
}
