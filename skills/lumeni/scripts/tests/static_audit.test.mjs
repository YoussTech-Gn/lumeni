import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { audit } from "../static_audit.mjs";
const parser = await import("@babel/parser").catch((e) => { if (e.code === "ERR_MODULE_NOT_FOUND") return null; throw e; });
const withParser = (name, fn) => test(name, { skip: parser ? false : "optional @babel/parser is not installed" }, fn);

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "lumeni-static-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, "components"));
  writeFileSync(join(root, "components", "A.jsx"), "export default () => <div style={{fontSize: 17}} />;\n");
  writeFileSync(join(root, "components", "B.jsx"), "export default () => <div style={{fontSize: 19}} />;\n");
  return root;
}
const script = resolve("skills/lumeni/scripts/static_audit.mjs");
withParser("changed files constrain findings", async (t) => {
  const root = fixture(t), env = await audit({ root, changed: ["components/A.jsx"] });
  assert.ok(env.evidence.some((e) => e.ruleId === "style:type-literals"));
  assert.ok(env.evidence.every((e) => e.file === "components/A.jsx"));
});
test("a missing parser writes limits and fails with exit code 3", async (t) => {
  const root = fixture(t), out = join(root, "out.json");
  await assert.rejects(() => audit({ root, out, loader: () => Promise.reject(Object.assign(new Error("missing"), { code: "ERR_MODULE_NOT_FOUND" })) }), (e) => e.exit === 3);
  assert.match(JSON.parse(readFileSync(out)).limits.join(" "), /parser is missing/);
});
withParser("CLI validates flags and fail-on-findings", (t) => {
  const root = fixture(t);
  assert.equal(spawnSync(process.execPath, [script, "--root", root, "--wrong"], { encoding: "utf8" }).status, 2);
  assert.equal(spawnSync(process.execPath, [script, "--root", root, "--fail-on-findings", "any"], { encoding: "utf8" }).status, 1);
  assert.equal(spawnSync(process.execPath, [script, "--root", root, "--fail-on-findings", "measured"], { encoding: "utf8" }).status, 0);
});
withParser("evidence snippets redact secrets", async (t) => {
  const root = fixture(t);
  writeFileSync(join(root, "components", "A.jsx"), "const apiKey = 'sensitive-value'; export default () => <div style={{fontSize: 17}} />;\n");
  const env = await audit({ root });
  assert.ok(env.evidence.some((e) => e.file === "components/A.jsx"));
  assert.ok(env.evidence.every((e) => !e.snippet.includes("sensitive-value")));
});
