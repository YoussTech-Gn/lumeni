// Full SARIF 2.1.0 schema check for static_audit, copy_lint and dom_probe output.
// Skips, rather than fails, when ajv or Playwright is not installed.
// node --test bench/sarif.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = fileURLToPath(new URL("..", import.meta.url));
const validateScript = join(repo, "tools/validate_sarif.mjs");
const web = ["mobile-wallet-rtl", "gradient-hero", "saas-modal-trap"];

function runValidator(files) {
  return spawnSync(process.execPath, [validateScript, ...files], { encoding: "utf8", cwd: repo });
}

async function ajvGap() {
  try {
    const { createValidator } = await import(pathToFileURL(validateScript).href);
    await createValidator();
    return null;
  } catch (e) {
    const missing = e?.exit === 3 || String(e?.message || "").startsWith("MISSING_DEP");
    if (missing) return String(e.message);
    throw e;
  }
}

function babelGap() {
  const parser = join(repo, "skills/lumeni/scripts/node_modules/@babel/parser/package.json");
  return existsSync(parser) ? null : "@babel/parser is not installed. Run: cd skills/lumeni/scripts && npm install";
}

function playwrightGap() {
  const pkg = join(repo, "skills/lumeni/scripts/node_modules/playwright/package.json");
  return existsSync(pkg) ? null : "playwright is not installed. Run: cd skills/lumeni/scripts && npm install && npx playwright install chromium";
}

function browserMissing(error) {
  const message = String(error?.message || error);
  return /Executable doesn't exist|npx playwright install|browserType\.launch|MISSING_DEP/i.test(message);
}

test("validate_sarif rejects missing arguments", () => {
  const result = runValidator([]);
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Usage/);
});

test("validate_sarif exits 1 when the document is not SARIF", async (t) => {
  const gap = await ajvGap();
  if (gap) return t.skip(gap);
  const dir = mkdtempSync(join(tmpdir(), "lumeni-sarif-"));
  const file = join(dir, "empty.json");
  writeFileSync(file, "{}\n");
  const result = runValidator([file]);
  rmSync(dir, { recursive: true, force: true });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /\/: must have required property/);
});

test("static_audit and copy_lint SARIF matches the 2.1.0 schema", async (t) => {
  const gap = await ajvGap() || babelGap();
  if (gap) return t.skip(gap);
  const { audit } = await import(pathToFileURL(join(repo, "skills/lumeni/scripts/static_audit.mjs")).href);
  const { lint } = await import(pathToFileURL(join(repo, "skills/lumeni/scripts/copy_lint.mjs")).href);
  const { toSarif } = await import(pathToFileURL(join(repo, "skills/lumeni/scripts/to_sarif.mjs")).href);
  const dir = mkdtempSync(join(tmpdir(), "lumeni-sarif-"));
  const files = [];
  const save = (name, envelope) => {
    const file = join(dir, name);
    writeFileSync(file, JSON.stringify(toSarif([envelope]), null, 2) + "\n");
    files.push(file);
  };
  save("nextjs.sarif", await audit({ root: join(repo, "bench/fixtures/nextjs") }));
  save("expo.sarif", await audit({ root: join(repo, "bench/fixtures/expo") }));
  save("copy.sarif", lint({ root: join(repo, "bench/fixtures/copy/bad") }));
  const result = runValidator(files);
  rmSync(dir, { recursive: true, force: true });
  assert.equal(result.status, 0, result.stderr);
});

test("dom_probe SARIF for three web fixtures matches the 2.1.0 schema", async (t) => {
  const gap = await ajvGap() || playwrightGap();
  if (gap) return t.skip(gap);
  const { probe, normalizeUrl } = await import(pathToFileURL(join(repo, "skills/lumeni/scripts/dom_probe.mjs")).href);
  const { toSarif } = await import(pathToFileURL(join(repo, "skills/lumeni/scripts/to_sarif.mjs")).href);
  const dir = mkdtempSync(join(tmpdir(), "lumeni-sarif-"));
  const files = [];
  try {
    for (const name of web) {
      const url = normalizeUrl(join(repo, "bench/fixtures/web", `${name}.html`));
      let envelope;
      try {
        envelope = await probe({ url });
      } catch (error) {
        if (browserMissing(error)) return t.skip(String(error.message));
        throw error;
      }
      const file = join(dir, `${name}.sarif`);
      writeFileSync(file, JSON.stringify(toSarif([envelope]), null, 2) + "\n");
      files.push(file);
    }
    const result = runValidator(files);
    assert.equal(result.status, 0, result.stderr);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
