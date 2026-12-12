// node --test "skills/lumeni/scripts/tests/*.test.mjs"
import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createEnvelope, addEvidence, redactSnippet, findingsExit, EXIT, VERSION, SCHEMA_VERSION } from "../lib/evidence.mjs";
import { fingerprint, normalizeLocation, formatId } from "../lib/fingerprint.mjs";
import { parseFlags } from "../lib/args.mjs";
import { detectStack, detectLocales, resolveRtlCapable, detectI18nLibrary } from "../lib/detect.mjs";

test("envelope carries the shared keys and schema 2.0", () => {
  const e = createEnvelope({ tool: "lumeni static_audit", target: "app", limits: ["x"] });
  for (const k of ["schema_version", "tool", "version", "runId", "generatedAt", "target", "limits", "evidence"]) assert.ok(k in e, k);
  assert.equal(e.schema_version, SCHEMA_VERSION);
  assert.equal(e.version, VERSION);
});

test("addEvidence assigns IDs and fingerprints and refuses severity or bad status", () => {
  const e = createEnvelope({ tool: "t" });
  const a = addEvidence(e, { kind: "static", status: "measured", ruleId: "rn:modal-no-request-close", message: "m", file: "app/x.tsx", line: 3, column: 2, snippet: "token = abc123" }, "S");
  assert.equal(a.id, "S-01");
  assert.match(a.fingerprint, /^[0-9a-f]{40}$/);
  assert.equal(a.snippet, "token = [redacted]");
  assert.equal(addEvidence(e, { kind: "static", status: "candidate", ruleId: "r", message: "m", file: "a", line: 1 }, "S").id, "S-02");
  assert.throws(() => addEvidence(e, { kind: "static", status: "measured", ruleId: "r", message: "m", severity: "Major" }, "S"));
  assert.throws(() => addEvidence(e, { kind: "static", status: "high", ruleId: "r", message: "m" }, "S"));
  assert.throws(() => addEvidence(e, { kind: "nope", status: "measured", ruleId: "r", message: "m" }, "S"));
});

test("fingerprints match across Windows and POSIX paths", () => {
  assert.equal(normalizeLocation("app\\(tabs)\\index.tsx"), "app/(tabs)/index.tsx");
  assert.equal(normalizeLocation("./a/b.tsx"), "a/b.tsx");
  assert.equal(normalizeLocation("C:\\x\\y.tsx"), "C:/x/y.tsx");
  assert.equal(fingerprint({ kind: "static", location: "a\\b.tsx", selector: "1:0", ruleId: "r" }), fingerprint({ kind: "static", location: "a/b.tsx", selector: "1:0", ruleId: "r" }));
  assert.equal(formatId("C", 7), "C-07");
});

test("redactSnippet caps length and hides secrets", () => {
  assert.equal(redactSnippet("x".repeat(200)).length, 120);
  assert.equal(redactSnippet('apiKey: "sk-123"'), "apiKey: [redacted]");
});

test("findingsExit follows --fail-on-findings", () => {
  const e = createEnvelope({ tool: "t" });
  addEvidence(e, { kind: "copy", status: "candidate", ruleId: "r", message: "m", file: "f", line: 1 }, "C");
  assert.equal(findingsExit(e, null), EXIT.OK);
  assert.equal(findingsExit(e, "measured"), EXIT.OK);
  assert.equal(findingsExit(e, "any"), EXIT.FINDINGS);
});

test("parseFlags handles string, list, repeat, choices, defaults and errors", () => {
  const spec = { "--root": { key: "root", type: "string", required: true }, "--changed": { key: "changed", type: "list" }, "--in": { key: "inputs", type: "repeat" }, "--rtl-capable": { key: "rtl", type: "string", choices: ["auto", "true", "false"], default: "auto" }, "--no-axe": { key: "axe", type: "false", default: true } };
  const a = parseFlags(["--root", ".", "--changed", "a.tsx", "b.tsx", "--in", "x.json", "--in", "y.json", "--no-axe"], spec);
  assert.deepEqual(a, { root: ".", changed: ["a.tsx", "b.tsx"], inputs: ["x.json", "y.json"], rtl: "auto", axe: false });
  assert.throws(() => parseFlags(["--bogus"], spec), (e) => e.exit === 2);
  assert.throws(() => parseFlags([], spec), /--root is required/);
  assert.throws(() => parseFlags(["--root", ".", "--rtl-capable", "maybe"], spec), /must be one of/);
});

test("detectStack, detectLocales and resolveRtlCapable", () => {
  const d = mkdtempSync(join(tmpdir(), "lumeni-detect-"));
  writeFileSync(join(d, "package.json"), JSON.stringify({ dependencies: { expo: "~54.0.0", "react-native": "0.81.0", i18next: "^23" } }));
  mkdirSync(join(d, "locales"));
  writeFileSync(join(d, "locales", "ar.json"), "{}");
  writeFileSync(join(d, "locales", "fr.json"), "{}");
  assert.equal(detectStack(d).stack, "expo");
  const locs = detectLocales(d).map((l) => l.code).sort();
  assert.deepEqual(locs, ["ar", "fr"]);
  assert.equal(resolveRtlCapable("auto", detectLocales(d)), true);
  assert.equal(resolveRtlCapable("false", detectLocales(d)), false);
  assert.deepEqual(detectI18nLibrary(d), ["i18next"]);
  const n = mkdtempSync(join(tmpdir(), "lumeni-next-"));
  writeFileSync(join(n, "package.json"), JSON.stringify({ dependencies: { next: "16.0.0" } }));
  mkdirSync(join(n, "messages", "en"), { recursive: true });
  writeFileSync(join(n, "messages", "en", "common.json"), "{}");
  assert.equal(detectStack(n).stack, "nextjs");
  assert.deepEqual(detectLocales(n).map((l) => l.code), ["en"]);
  assert.equal(resolveRtlCapable("auto", detectLocales(n)), false);
});
