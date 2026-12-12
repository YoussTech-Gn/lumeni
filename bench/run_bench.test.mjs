// node --test "bench/**/*.test.mjs"  (no browser needed)
import test from "node:test";
import assert from "node:assert/strict";
import { parseArgs, probeFindings, score, matches } from "./run_bench.mjs";

test("parseArgs accepts tool aliases and rejects unknown flags", () => {
  assert.equal(parseArgs(["--tool", "probe"]).tool, "probe");
  assert.throws(() => parseArgs(["--tool", "nope"]));
  assert.throws(() => parseArgs(["--bogus"]));
});

test("probeFindings flattens candidates, manual contrast, physical rules and v2 state checks", () => {
  const f = probeFindings({ evidence: [{
    candidates: { targetsUnder24: [{ selector: "a" }], targetsUnder24Spaced: [{ selector: "button.close" }], contrastBelowRequired: [], placeholdersBelowRequired: [{ selector: "input#phone" }] },
    manualContrast: [{ selector: "h1", reason: "background-image" }],
    measurements: { physicalCssRules: [".hint { margin-left: 12px; }"], physicalOffsets: [] },
  }, { kind: "state-check", ruleId: "escape-does-not-close", selector: "#dialog" }] });
  const keys = f.map((x) => `${x.ruleOrCheck}:${x.locator}`);
  assert.deepEqual(keys, ["target-size:a", "target-size-spaced:button.close", "placeholder-contrast:input#phone", "manual-contrast:h1", "physical-css:.hint", "escape-does-not-close:#dialog"]);
});

test("matches uses rule plus locator substring, * matches any locator", () => {
  assert.ok(matches({ ruleOrCheck: "contrast", locator: "p#x.low" }, { ruleOrCheck: "contrast", locator: "#x" }));
  assert.ok(matches({ ruleOrCheck: "contrast", locator: "p" }, { ruleOrCheck: "contrast", locator: "*" }));
  assert.ok(!matches({ ruleOrCheck: "contrast", locator: "p" }, { ruleOrCheck: "physical-css", locator: "*" }));
});

test("score fails on a missed expectation or a forbidden report, and does not gate pending ones", () => {
  const answers = { fixture: "f", tool: "dom_probe",
    expected: [{ ruleOrCheck: "contrast", locator: "#a" }, { ruleOrCheck: "focus-trap", locator: "#d", since: "5.0.0-alpha.3" }],
    mustNotReport: [{ ruleOrCheck: "physical-css", locator: "*" }] };
  assert.equal(score(answers, [{ ruleOrCheck: "contrast", locator: "p#a" }]).pass, true);
  assert.equal(score(answers, []).pass, false);
  assert.equal(score(answers, [{ ruleOrCheck: "contrast", locator: "p#a" }, { ruleOrCheck: "physical-css", locator: ".x" }]).pass, false);
  assert.equal(score(answers, [{ ruleOrCheck: "contrast", locator: "p#a" }]).pending[0].found, false);
});
