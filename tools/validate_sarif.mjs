#!/usr/bin/env node
// Validate one or more SARIF files against the vendored OASIS SARIF 2.1.0 schema.
// Usage: node tools/validate_sarif.mjs <file.sarif>...
// Exit 0 valid, 1 invalid, 2 usage, 3 ajv not installed, 4 internal.
// ajv is a maintainer dependency (tools/package.json), not a skill dependency.
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { runMain, UsageError, MissingDepError, EXIT } from "../skills/lumeni/scripts/lib/evidence.mjs";

const SCHEMA_URL = new URL("./schemas/sarif-schema-2.1.0.json", import.meta.url);
const INSTALL = "Install them with: npm install --prefix tools    or, from the repository root: npm install --no-save ajv-draft-04 ajv-formats";

export async function createValidator() {
  let Ajv;
  let addFormats;
  try {
    ({ default: Ajv } = await import("ajv-draft-04"));
    ({ default: addFormats } = await import("ajv-formats"));
  } catch (e) {
    if (e?.code === "ERR_MODULE_NOT_FOUND") {
      throw new MissingDepError("ajv-draft-04 and ajv-formats", INSTALL);
    }
    throw e;
  }
  const schema = JSON.parse(readFileSync(SCHEMA_URL, "utf8"));
  const ajv = new Ajv({ allErrors: true, strict: false, validateSchema: false });
  addFormats(ajv);
  return ajv.compile(schema);
}

// ajv instancePath is a JSON pointer. The document root is reported as "/".
export function explainErrors(errors, limit = 10) {
  const list = errors || [];
  const lines = list.slice(0, limit).map((e) => {
    const pointer = e.instancePath ? e.instancePath : "/";
    return `${pointer}: ${e.message}`;
  });
  if (list.length > limit) lines.push(`... ${list.length - limit} more`);
  return lines;
}

export async function validateDocuments(docs) {
  const validate = await createValidator();
  return docs.map((doc) => {
    const ok = validate(doc);
    return { ok: Boolean(ok), errors: ok ? [] : validate.errors || [] };
  });
}

async function main() {
  const files = process.argv.slice(2);
  if (!files.length || files.some((f) => f.startsWith("-"))) {
    throw new UsageError("Usage: node tools/validate_sarif.mjs <file.sarif>...");
  }
  const docs = [];
  for (const file of files) {
    const abs = resolve(file);
    if (!existsSync(abs)) throw new UsageError(`File not found: ${file}`);
    let text;
    try { text = readFileSync(abs, "utf8"); }
    catch (e) { throw new UsageError(`Could not read ${file}: ${e.message}`); }
    try { docs.push(JSON.parse(text)); }
    catch (e) {
      console.error(`${file}: not valid JSON (${e.message})`);
      return 1;
    }
  }
  const validate = await createValidator();
  let invalid = false;
  for (let i = 0; i < files.length; i++) {
    const ok = validate(docs[i]);
    if (ok) continue;
    invalid = true;
    const errors = validate.errors || [];
    console.error(`${files[i]}: ${errors.length} schema error(s)`);
    for (const line of explainErrors(errors)) console.error(`  ${line}`);
  }
  return invalid ? 1 : EXIT.OK;
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) runMain(main);
