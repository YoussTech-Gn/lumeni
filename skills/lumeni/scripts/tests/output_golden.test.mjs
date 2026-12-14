// Golden counts for the frozen dom_probe envelopes in fixtures/probe-*.json.
// Those envelopes were produced with default probe flags on 2026-12-14:
//   node skills/lumeni/scripts/dom_probe.mjs --url bench/fixtures/web/<name>.html
// Counts below come from to_sarif on the frozen files:
//   node --input-type=module -e 'import { readFileSync } from "node:fs"; import { toSarif } from "./skills/lumeni/scripts/to_sarif.mjs"; ...'
// contrastBelowRequired was empty on all three pages. gradient-hero's contrast
// candidates are manualContrast (text on a gradient). Removing one of them at
// reflow-320 is the diff scenario.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { toSarif } from "../to_sarif.mjs";
import { diff } from "../lumeni_diff.mjs";

const EXPECTED = {
  "mobile-wallet-rtl": {
    total: 12,
    byRule: { "probe:placeholder-contrast": 6, "probe:physical-css": 3, "empty-submit": 3 },
    byViewport: { "reflow-320": 4, "mobile-412": 4, "desktop-1440": 4 },
  },
  "gradient-hero": {
    total: 6,
    byRule: { "probe:manual-contrast": 6 },
    byViewport: { "reflow-320": 2, "mobile-412": 2, "desktop-1440": 2 },
  },
  "saas-modal-trap": {
    total: 8,
    byRule: { "escape-does-not-close": 3, "focus-not-restored": 3, "focus-trap": 2 },
    byViewport: { "reflow-320": 2, "mobile-412": 3, "desktop-1440": 3 },
  },
};

function load(name) {
  return JSON.parse(readFileSync(new URL(`./fixtures/probe-${name}.json`, import.meta.url), "utf8"));
}

function tally(sarif) {
  const byRule = {};
  const byViewport = {};
  for (const result of sarif.runs[0].results) {
    byRule[result.ruleId] = (byRule[result.ruleId] || 0) + 1;
    const viewport = result.properties?.viewport?.name || "(none)";
    byViewport[viewport] = (byViewport[viewport] || 0) + 1;
  }
  return { total: sarif.runs[0].results.length, byRule, byViewport };
}

for (const [name, want] of Object.entries(EXPECTED)) {
  test(`to_sarif counts for probe-${name}`, () => {
    const sarif = toSarif([load(name)]);
    const got = tally(sarif);
    assert.equal(sarif.runs[0].results.some((result) => result.ruleId === "probe:viewport"), false);
    assert.equal(got.total, want.total);
    assert.deepEqual(got.byRule, want.byRule);
    assert.deepEqual(got.byViewport, want.byViewport);
  });
}

test("removing one manual-contrast candidate at one viewport is a single fixed finding", () => {
  const before = load("gradient-hero");
  const after = structuredClone(before);
  const host = after.evidence.find((entry) => entry.viewport?.name === "reflow-320" && entry.manualContrast?.length);
  const removed = host.manualContrast.shift();
  const delta = diff(before, after);
  assert.equal(delta.fixed.length, 1);
  assert.equal(delta.new.length, 0);
  assert.equal(delta.notRechecked.length, 0);
  assert.equal(delta.fixed[0].ruleId, "probe:manual-contrast");
  assert.equal(delta.fixed[0].viewport.name, "reflow-320");
  assert.equal(delta.fixed[0].selector, removed.selector);
  assert.equal(delta.stillFailing.length, toSarif([before]).runs[0].results.length - 1);
});
