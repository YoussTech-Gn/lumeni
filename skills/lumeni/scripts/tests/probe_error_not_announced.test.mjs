// error-not-announced: new error text after an allowed empty submit, and the cases that count as announced.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { probe } from "../dom_probe.mjs";

// These tests drive a real browser. Skip (not fail) where Playwright or Chromium is missing, as in CI's browserless job.
const BROWSER_GAP = await (async () => {
  try {
    const { chromium } = await import("playwright");
    return existsSync(chromium.executablePath()) ? false : "Chromium is not installed (npx playwright install chromium)";
  } catch { return "playwright is not installed (cd skills/lumeni/scripts && npm install)"; }
})();

const PAGE = `<!doctype html>
<html lang="en"><body>
<form id="silent" novalidate><input id="silent-in"><div id="silent-err"></div><button type="submit">Save</button></form>
<form id="alert-present" novalidate><input><div id="ap" role="alert"></div><button type="submit">Save</button></form>
<form id="alert-injected" novalidate><input><div id="ai"></div><button type="submit">Save</button></form>
<form id="status-present" novalidate><input><p id="sp" role="status"></p><button type="submit">Save</button></form>
<form id="status-injected" novalidate><input><div id="si"></div><button type="submit">Save</button></form>
<form id="live-polite" novalidate><input><div id="lp" aria-live="polite"></div><button type="submit">Save</button></form>
<form id="live-assertive" novalidate><input><div id="la" aria-live="assertive"></div><button type="submit">Save</button></form>
<form id="focus-field" novalidate><input id="ff" required aria-describedby="ff-err"><div id="ff-err"></div><button type="submit">Save</button></form>
<form id="focus-errmsg" novalidate><input id="em" required aria-invalid="true" aria-errormessage="em-err"><div id="em-err"></div><button type="submit">Save</button></form>
<form id="focus-summary" novalidate><div id="sum" tabindex="-1"><p id="sum-text"></p></div><button type="submit">Save</button></form>
<form id="described" novalidate><input id="de" required aria-describedby="de-err"><div id="de-err"></div><button type="submit">Save</button></form>
<form id="native"><input id="nat" required><button type="submit">Save</button></form>
<form id="quiet" novalidate><input id="quiet-in"><button type="submit">Save</button></form>
<form id="sib" novalidate><input id="sib-in"><button type="submit">Save</button></form>
<div id="sib-err"></div>
<script>
  const text = (id, value) => { document.getElementById(id).textContent = value; };
  const stop = (id, fn) => document.getElementById(id).addEventListener("submit", (event) => { event.preventDefault(); fn(); });
  stop("silent", () => text("silent-err", "Enter a value."));
  stop("alert-present", () => text("ap", "Enter a value."));
  stop("alert-injected", () => {
    const el = document.createElement("div");
    el.setAttribute("role", "alert");
    el.textContent = "Enter a value.";
    document.getElementById("ai").append(el);
  });
  stop("status-present", () => text("sp", "Enter a value."));
  stop("status-injected", () => {
    const el = document.createElement("div");
    el.setAttribute("role", "status");
    el.textContent = "Enter a value.";
    document.getElementById("si").append(el);
  });
  stop("live-polite", () => text("lp", "Enter a value."));
  stop("live-assertive", () => text("la", "Enter a value."));
  stop("focus-field", () => { text("ff-err", "Enter a value."); document.getElementById("ff").focus(); });
  stop("focus-errmsg", () => { text("em-err", "Enter a value."); document.getElementById("em").focus(); });
  stop("focus-summary", () => { text("sum-text", "Fix the highlighted fields."); document.getElementById("sum").focus(); });
  stop("described", () => text("de-err", "Enter a value."));
  stop("quiet", () => {});
  stop("sib", () => text("sib-err", "Enter a value."));
</script>
</body></html>`;

test("error-not-announced flags only unannounced new error text", { timeout: 60_000, skip: BROWSER_GAP }, async () => {
  const dir = mkdtempSync(join(tmpdir(), "lumeni-err-"));
  const file = join(dir, "errors.html");
  writeFileSync(file, PAGE);
  try {
    const env = await probe({ url: pathToFileURL(file).href, axe: false, wait: { kind: "load" }, viewports: "800x600" });
    const announced = env.evidence.filter((e) => e.ruleId === "error-not-announced").map((e) => e.selector);
    assert.deepEqual(announced.sort(), ["form#described", "form#sib", "form#silent", "form#status-injected"]);
    for (const entry of env.evidence.filter((e) => e.ruleId === "error-not-announced")) {
      assert.equal(entry.status, "candidate");
      assert.equal(entry.state, "empty-submit");
      assert.equal(entry.kind, "state-check");
    }
    const empty = new Set(env.evidence.filter((e) => e.ruleId === "empty-submit").map((e) => e.selector));
    assert.ok(empty.has("form#native"));
    assert.equal(announced.includes("form#native"), false);
    assert.equal(announced.includes("form#quiet"), false);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
