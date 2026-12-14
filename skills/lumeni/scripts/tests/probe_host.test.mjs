// Proves the probe does not submit forms or click destructive controls on a non-local host.
import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { probe } from "../dom_probe.mjs";
import { UsageError } from "../lib/evidence.mjs";

// These tests drive a real browser. Skip (not fail) where Playwright or Chromium is missing, as in CI's browserless job.
const BROWSER_GAP = await (async () => {
  try {
    const { chromium } = await import("playwright");
    return existsSync(chromium.executablePath()) ? false : "Chromium is not installed (npx playwright install chromium)";
  } catch { return "playwright is not installed (cd skills/lumeni/scripts && npm install)"; }
})();

const PAGE = `<!doctype html>
<html lang="en"><body>
<button type="button" id="del">Delete account</button>
<button type="button" id="pay">Pay now</button>
<button type="button" id="fr">Envoyer</button>
<button type="button" id="ar">إرسال</button>
<form id="account" method="post" action="/submit">
  <label for="name">Name</label>
  <input id="name" name="name">
  <button type="submit" id="go">Save</button>
</form>
<script>
  for (const id of ["del", "pay", "fr", "ar"]) {
    document.getElementById(id).addEventListener("click", () => { fetch("/click", { method: "POST" }); });
  }
  document.getElementById("account").addEventListener("submit", (event) => {
    event.preventDefault();
    fetch("/submit", { method: "POST" });
  });
</script>
</body></html>`;

function listen() {
  const counts = { submit: 0, click: 0 };
  const server = createServer((req, res) => {
    const done = () => {
      if (req.method === "POST" && req.url === "/submit") counts.submit += 1;
      if (req.method === "POST" && req.url === "/click") counts.click += 1;
      if (req.method === "GET") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        res.end(PAGE);
        return;
      }
      res.writeHead(204);
      res.end();
    };
    req.on("data", () => {});
    req.on("end", done);
  });
  return new Promise((resolve, reject) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, counts, port: server.address().port }));
    server.on("error", reject);
  });
}

const probeOpts = { axe: false, wait: { kind: "load" }, viewports: "800x600" };
const remoteLaunch = { args: ["--host-resolver-rules=MAP lumeni-remote.test 127.0.0.1"] };

test("submit and destructive clicks stay on the local host", { timeout: 60_000, skip: BROWSER_GAP }, async () => {
  const { server, counts, port } = await listen();
  const local = `http://127.0.0.1:${port}/`;
  const remote = `http://lumeni-remote.test:${port}/`;
  const dir = mkdtempSync(join(tmpdir(), "lumeni-flow-"));
  const flow = join(dir, "flow.json");
  writeFileSync(flow, JSON.stringify({ steps: [{ action: "click", selector: "#go" }] }));
  try {
    counts.submit = 0; counts.click = 0;
    const localRun = await probe({ ...probeOpts, url: local });
    assert.ok(localRun.limits.some((line) => line.includes("empty-submit")), "empty-submit ran on the local host");
    assert.equal(counts.submit, 1);
    assert.equal(counts.click, 0);

    counts.submit = 0; counts.click = 0;
    const remoteRun = await probe({ ...probeOpts, url: remote, launchOptions: remoteLaunch });
    assert.ok(remoteRun.limits.some((line) => line.startsWith("Only the initial")), "states were not exercised");
    assert.equal(remoteRun.limits.some((line) => line.startsWith("States exercised")), false);
    assert.equal(counts.submit, 0);
    assert.equal(counts.click, 0);

    counts.submit = 0; counts.click = 0;
    const autoRun = await probe({ ...probeOpts, url: remote, states: "auto", launchOptions: remoteLaunch });
    assert.ok(autoRun.limits.some((line) => line.startsWith("States exercised")));
    assert.equal(autoRun.limits.some((line) => line.includes("empty-submit")), false);
    assert.equal(counts.submit, 0);
    assert.equal(counts.click, 0);

    counts.submit = 0; counts.click = 0;
    await assert.rejects(
      () => probe({ ...probeOpts, url: remote, flow, launchOptions: remoteLaunch }),
      (err) => err instanceof UsageError && err.exit === 2,
    );
    assert.equal(counts.submit, 0);
    assert.equal(counts.click, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
    await new Promise((resolve) => server.close(resolve));
  }
});
