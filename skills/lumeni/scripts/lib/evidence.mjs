// The Lumeni JSON envelope (schema 2.0) and the evidence entry contract. Every script writes this.
// Top-level keys schema_version, tool, version, generatedAt, target and limits are shared with
// Provenia and Kinetia; keep their meaning identical.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { makeRunId, formatId, fingerprint } from "./fingerprint.mjs";

export const SKILL_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
export const VERSION = readFileSync(join(SKILL_DIR, "SKILL.md"), "utf8").match(/^\s+version:\s*"([^"]+)"/m)[1];
export const SCHEMA_VERSION = "2.0";
// Canonical repository (renamed from YoussTech-Gn/lumeni in 2026-12; the installed skill is still named lumeni).
export const REPO_URL = "https://github.com/YoussTech-Gn/lumeni-ux";

// Exit codes, aligned with Provenia: 0 ran (findings may exist), 1 findings and --fail-on-findings matched,
// 2 usage error, 3 an optional dependency or capability is missing (fall back a tier), 4 internal error.
export const EXIT = Object.freeze({ OK: 0, FINDINGS: 1, USAGE: 2, MISSING_DEP: 3, INTERNAL: 4 });

// measured: a deterministic fact (file presence, a parsed attribute, a computed value).
// candidate: needs the agent's judgment before it becomes a finding. Scripts never assign severity.
export const STATUS = Object.freeze(["measured", "candidate"]);
export const KINDS = Object.freeze(["static", "copy", "dom-measurement", "state-check", "flow-capture", "axe"]);

export class UsageError extends Error { constructor(msg) { super(msg); this.exit = EXIT.USAGE; } }
export class MissingDepError extends Error { constructor(dep, hint = "") { super(`MISSING_DEP: ${dep} is not installed.${hint ? " " + hint : ""}`); this.exit = EXIT.MISSING_DEP; } }

export function createEnvelope({ tool, target = null, limits = [], extra = {}, now = new Date() }) {
  return { schema_version: SCHEMA_VERSION, tool, version: VERSION, runId: makeRunId(now), generatedAt: now.toISOString(), target, ...extra, limits: [...limits], evidence: [] };
}

const SECRET = /((?:api[_-]?key|token|secret|password|passwd)["']?\s*[:=]\s*)(["'`]?)[^\s"'`,;]+\2/gi;
// Snippets are at most 120 characters and never carry credentials.
export function redactSnippet(text) {
  return String(text ?? "").replace(SECRET, "$1[redacted]").replace(/\s+/g, " ").trim().slice(0, 120);
}

// Appends one evidence entry. Required: kind, status, ruleId, message, and a location
// (file + line for static/copy, url + selector for DOM). Adds id and fingerprint.
export function addEvidence(envelope, entry, prefix) {
  if (!KINDS.includes(entry.kind)) throw new Error(`unknown evidence kind ${entry.kind}`);
  if (!STATUS.includes(entry.status)) throw new Error(`status must be measured or candidate, got ${entry.status}`);
  if ("severity" in entry) throw new Error("scripts never assign severity; the agent does");
  if (!entry.ruleId || !entry.message) throw new Error("evidence needs ruleId and message");
  const location = entry.file ?? entry.url ?? envelope.target;
  const selector = entry.line != null ? `${entry.line}:${entry.column ?? 0}` : entry.selector ?? "";
  const out = {
    id: formatId(prefix, envelope.evidence.length + 1),
    ...entry,
    ...(entry.snippet != null ? { snippet: redactSnippet(entry.snippet) } : {}),
    fingerprint: fingerprint({ kind: entry.kind, location, selector, ruleId: entry.ruleId }),
  };
  envelope.evidence.push(out);
  return out;
}

// --fail-on-findings measured|any -> exit 1 when a matching entry exists.
export function findingsExit(envelope, failOn) {
  if (!failOn) return EXIT.OK;
  const hit = envelope.evidence.some((e) => failOn === "any" || e.status === "measured");
  return hit ? EXIT.FINDINGS : EXIT.OK;
}

export function writeEnvelope(envelope, out) {
  const json = JSON.stringify(envelope, null, 2) + "\n";
  if (out) { mkdirSync(dirname(resolve(out)), { recursive: true }); writeFileSync(out, json); }
  else process.stdout.write(json);
}

// Standard main wrapper: maps thrown errors to exit codes and prints one line to stderr.
export async function runMain(fn) {
  try { process.exitCode = (await fn()) ?? EXIT.OK; }
  catch (e) {
    console.error(String(e?.message || e));
    process.exitCode = e?.exit ?? (String(e?.message).startsWith("MISSING_DEP") ? EXIT.MISSING_DEP : EXIT.INTERNAL);
  }
}
