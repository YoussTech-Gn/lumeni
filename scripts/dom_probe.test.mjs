// Runs without a browser: node --test scripts/
import test from "node:test";
import assert from "node:assert/strict";
import { parseArgs, normalizeUrl, sanitizeUrl, summarize, VIEWPORTS } from "./dom_probe.mjs";

test("parseArgs reads url, out and --no-axe", () => {
  assert.deepEqual(parseArgs(["--url", "http://localhost:3000", "--out", "e.json", "--no-axe"]), { url: "http://localhost:3000", out: "e.json", axe: false });
});

test("parseArgs rejects unknown flags", () => {
  assert.throws(() => parseArgs(["--bogus"]));
});

test("normalizeUrl requires a value and converts local paths", () => {
  assert.throws(() => normalizeUrl(undefined));
  assert.equal(normalizeUrl("https://example.com/a"), "https://example.com/a");
  assert.match(normalizeUrl("evals/fixtures/reservation.html"), /^file:\/\/\//);
});

test("sanitizeUrl strips credentials, query and hash", () => {
  assert.equal(sanitizeUrl("https://u:p@example.com/a?token=1#x"), "https://example.com/a");
});

test("summarize flags small targets and low contrast", () => {
  const s = summarize({
    targets: [{ selector: "a", width: 18, height: 18 }, { selector: "b", width: 30, height: 30 }, { selector: "c", width: 48, height: 48 }],
    contrast: [{ selector: "p", ratio: 3.1, required: 4.5 }, { selector: "h1", ratio: 7, required: 3 }],
    placeholders: [{ selector: "input", ratio: 2.5, required: 4.5 }],
  });
  assert.equal(s.targetsUnder24.length, 1);
  assert.equal(s.targetsUnder44.length, 1);
  assert.equal(s.contrastBelowRequired.length, 1);
  assert.equal(s.placeholdersBelowRequired.length, 1);
});

test("viewports include the WCAG 1.4.10 reflow width", () => {
  assert.ok(VIEWPORTS.some((v) => v.width === 320));
});
