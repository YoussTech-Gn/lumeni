// Runs without a browser: node --test "skills/lumeni/scripts/tests/*.test.mjs"
import test from "node:test";
import assert from "node:assert/strict";
import { parseArgs, parseWait, normalizeUrl, sanitizeUrl, summarize, buildLimits, fingerprint, formatId, makeRunId, VIEWPORTS, CHECKS } from "../dom_probe.mjs";

test("parseArgs reads url, out and --no-axe", () => {
  const a = parseArgs(["--url", "http://localhost:3000", "--out", "e.json", "--no-axe"]);
  assert.equal(a.url, "http://localhost:3000");
  assert.equal(a.out, "e.json");
  assert.equal(a.axe, false);
  assert.deepEqual(a.wait, { kind: "networkidle" });
  assert.equal(a.rtlCapable, false);
  assert.equal(a.idPrefix, "P");
});

test("parseArgs rejects unknown flags", () => {
  assert.throws(() => parseArgs(["--bogus"]));
});

test("normalizeUrl requires a value and converts local paths", () => {
  assert.throws(() => normalizeUrl(undefined));
  assert.equal(normalizeUrl("https://example.com/a"), "https://example.com/a");
  assert.match(normalizeUrl("bench/fixtures/web/reservation.html"), /^file:\/\/\//);
});

test("sanitizeUrl strips credentials, query and hash", () => {
  assert.equal(sanitizeUrl("https://u:p@example.com/a?token=1#x"), "https://example.com/a");
});

test("summarize flags small targets and low contrast", () => {
  const s = summarize({
    targets: [{ selector: "a", width: 18, height: 18, spacingOk: false }, { selector: "s", width: 18, height: 18, spacingOk: true }, { selector: "b", width: 30, height: 30 }, { selector: "c", width: 48, height: 48 }],
    contrast: [{ selector: "p", ratio: 3.1, required: 4.5 }, { selector: "h1", ratio: 7, required: 3 }],
    placeholders: [{ selector: "input", ratio: 2.5, required: 4.5 }],
  });
  assert.equal(s.targetsUnder24.length, 1);
  assert.equal(s.targetsUnder24Spaced.length, 1);
  assert.equal(s.targetsUnder24Spaced[0].selector, "s");
  assert.equal(s.targetsUnder44.length, 1);
  assert.equal(s.contrastBelowRequired.length, 1);
  assert.equal(s.placeholdersBelowRequired.length, 1);
});

test("viewports include the WCAG 1.4.10 reflow width", () => {
  assert.ok(VIEWPORTS.some((v) => v.width === 320));
});

test("parseArgs reads --wait, --rtl-capable and --id-prefix", () => {
  const a = parseArgs(["--url", "x.html", "--wait", "selector:#late", "--rtl-capable", "--id-prefix", "Q"]);
  assert.deepEqual(a.wait, { kind: "selector", selector: "#late" });
  assert.equal(a.rtlCapable, true);
  assert.equal(a.idPrefix, "Q");
  assert.throws(() => parseArgs(["--id-prefix", "-x"]));
});

test("parseWait accepts the three load states and selector:, rejects the rest", () => {
  for (const k of ["load", "domcontentloaded", "networkidle"]) assert.deepEqual(parseWait(k), { kind: k });
  assert.throws(() => parseWait("idle"));
  assert.throws(() => parseWait("selector:"));
});

test("IDs carry the prefix and run IDs are unique", () => {
  assert.equal(formatId("P", 1), "P-01");
  assert.equal(formatId("S", 12), "S-12");
  assert.match(makeRunId(new Date("2026-01-01T00:00:00Z")), /^2026-01-01T00:00:00\.000Z-[0-9a-f]{6}$/);
  assert.notEqual(makeRunId(), makeRunId());
});

test("fingerprint is stable and ignores query, hash and credentials", () => {
  const a = fingerprint({ kind: "dom-measurement", location: "https://u:p@example.com/a?x=1#h", selector: "mobile-412" });
  const b = fingerprint({ kind: "dom-measurement", location: "https://example.com/a", selector: "mobile-412" });
  assert.equal(a, b);
  assert.match(a, /^[0-9a-f]{40}$/);
  assert.notEqual(a, fingerprint({ kind: "dom-measurement", location: "https://example.com/a", selector: "reflow-320" }));
  assert.equal(fingerprint({ kind: "static", location: "src\\a.tsx", selector: "12" }), fingerprint({ kind: "static", location: "src/a.tsx", selector: "12" }));
});

test("buildLimits reports every silent cap", () => {
  const l = buildLimits({ textTotal: 450, textChecked: 400, physicalTotal: 25, physicalCssRules: new Array(20).fill("x"), unreadableSheets: ["https://cdn.example/a.css"], manualContrast: [{ selector: "h1", reason: "background-image" }] });
  assert.ok(l.some((x) => x.includes("first 400 of 450")));
  assert.ok(l.some((x) => x.includes("truncated to 20 of 25")));
  assert.ok(l.some((x) => x.includes("1 stylesheet(s) unreadable") && x.includes("cdn.example")));
  assert.ok(l.some((x) => x.includes("manual measurement")));
  assert.deepEqual(buildLimits({ textTotal: 3, textChecked: 3, physicalTotal: 0, physicalCssRules: [], unreadableSheets: [], manualContrast: [] }), []);
});

test("CHECKS lists the 5.1 probe names", () => {
  assert.ok(CHECKS.includes("error-not-announced"));
  assert.ok(CHECKS.includes("primary-cta-count"));
});
