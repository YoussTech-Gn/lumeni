// primary-cta-count: explicit primary signals in the initial viewport, never colour alone.
import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { probe, NO_PRIMARY_SIGNAL } from "../dom_probe.mjs";

// These tests drive a real browser. Skip (not fail) where Playwright or Chromium is missing, as in CI's browserless job.
const BROWSER_GAP = await (async () => {
  try {
    const { chromium } = await import("playwright");
    return existsSync(chromium.executablePath()) ? false : "Chromium is not installed (npx playwright install chromium)";
  } catch { return "playwright is not installed (cd skills/lumeni/scripts && npm install)"; }
})();

const PAGE = `<!doctype html>
<html lang="en"><body>
<button id="a" class="btn-primary" type="button">Save</button>
<button id="b" data-variant="primary" type="button">Publish</button>
<button id="d" data-primary type="button">Keep</button>
<button id="e" class="button--primary" type="button">Share</button>
<header><button id="h" class="btn-primary" type="button">Account</button></header>
<nav><button id="n" data-primary type="button">Menu</button></nav>
<div role="banner"><button id="bn" class="btn-primary" type="button">Brand</button></div>
<div role="toolbar"><button id="t" class="button--primary" type="button">Bold</button></div>
<table><tr><td><button id="c" class="btn-primary" type="button">Row</button></td></tr></table>
<form id="one"><button id="s" type="submit">Continue</button></form>
<form id="two"><button type="submit">Left</button><button type="submit">Right</button></form>
<button type="button" style="background:#0b6b3a;color:#fff">Green only</button>
</body></html>`;

const ONE = `<!doctype html><html lang="en"><body>
<header><button class="btn-primary" type="button">Log out</button></header>
<main><button id="go" class="btn-primary" type="button">Continue</button></main>
</body></html>`;

const NONE = `<!doctype html><html lang="en"><body>
<button type="button" style="background:blue;color:white">Continue</button>
<form><button>Save</button><button>Other</button></form>
</body></html>`;

async function run(html) {
  const dir = mkdtempSync(join(tmpdir(), "lumeni-cta-"));
  const file = join(dir, "page.html");
  writeFileSync(file, html);
  try {
    return await probe({ url: pathToFileURL(file).href, axe: false, wait: { kind: "load" }, viewports: "800x600" });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test("primary-cta-count uses explicit signals and skips chrome", { timeout: 45_000, skip: BROWSER_GAP }, async () => {
  const env = await run(PAGE);
  const hits = env.evidence.filter((e) => e.ruleId === "primary-cta-count");
  assert.equal(hits.length, 1);
  assert.equal(hits[0].status, "candidate");
  assert.equal(hits[0].state, "initial");
  assert.deepEqual(hits[0].details.selectors, ["#a", "#b", "#d", "#e", "#s"]);
  assert.equal(env.limits.includes(NO_PRIMARY_SIGNAL), false);
});

test("one primary beside header actions is not reported", { timeout: 45_000, skip: BROWSER_GAP }, async () => {
  const env = await run(ONE);
  assert.equal(env.evidence.some((e) => e.ruleId === "primary-cta-count"), false);
  assert.equal(env.limits.includes(NO_PRIMARY_SIGNAL), false);
});

test("no primary signal is a limit, not a finding", { timeout: 45_000, skip: BROWSER_GAP }, async () => {
  const env = await run(NONE);
  assert.equal(env.evidence.some((e) => e.ruleId === "primary-cta-count"), false);
  assert.ok(env.limits.includes(NO_PRIMARY_SIGNAL));
});
