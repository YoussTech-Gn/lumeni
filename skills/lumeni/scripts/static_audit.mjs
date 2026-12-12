#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve, join, relative, isAbsolute } from "node:path";
import { pathToFileURL } from "node:url";
import { parseFlags } from "./lib/args.mjs";
import { walk, detectStack, detectLocales, detectI18nLibrary, resolveRtlCapable } from "./lib/detect.mjs";
import { createEnvelope, addEvidence, writeEnvelope, findingsExit, runMain, UsageError, MissingDepError } from "./lib/evidence.mjs";
import * as style from "./rules/style.mjs";
import * as web from "./rules/web.mjs";
import * as nextjs from "./rules/nextjs.mjs";
import * as rn from "./rules/rn.mjs";

const flags = {
  "--root": { key: "root", type: "string", required: true },
  "--stack": { key: "stack", type: "string", default: "auto", choices: ["auto", "nextjs", "expo", "rn", "web"] },
  "--changed": { key: "changed", type: "list" },
  "--rtl-capable": { key: "rtlCapable", type: "string", default: "auto", choices: ["auto", "true", "false"] },
  "--out": { key: "out", type: "string" },
  "--fail-on-findings": { key: "failOn", type: "string", choices: ["measured", "any"] },
};
const sourceExt = /\.[cm]?[jt]sx?$/i;
const supported = /\.(?:[cm]?[jt]sx?|css|html?)$/i;
const maxFiles = 20000;

export async function audit({ root, stack = "auto", rtlCapable = "auto", changed = [], loader = () => import("@babel/parser"), out = null } = {}) {
  if (!root || !existsSync(root) || !statSync(root).isDirectory()) throw new UsageError(`--root is not a directory: ${root ?? ""}`);
  const abs = resolve(root);
  const files = walk(abs, { maxFiles: maxFiles + 1 }).sort();
  const locales = detectLocales(abs, files);
  const actualStack = stack === "auto" ? detectStack(abs).stack : stack;
  const env = createEnvelope({ tool: "lumeni static_audit", target: root, extra: { root, stack: actualStack, rtlCapable: resolveRtlCapable(rtlCapable, locales), locales } });
  let parser;
  try { parser = await loader(); }
  catch (e) {
    if (e.code !== "ERR_MODULE_NOT_FOUND" && e.code !== "MODULE_NOT_FOUND") throw e;
    const error = new MissingDepError("@babel/parser", "Run: cd <skill>/scripts && npm install");
    env.limits.push("No files were checked because @babel/parser is missing.");
    if (out) writeEnvelope(env, out);
    throw error;
  }
  if (files.length > maxFiles) { files.length = maxFiles; env.limits.push(`File cap reached: only ${maxFiles} files were inspected.`); }
  const normalized = changed.map((f) => (isAbsolute(f) ? relative(abs, f) : f).replace(/\\/g, "/").replace(/^\.\//, ""));
  const changedSet = new Set(normalized);
  env.scope = normalized.length ? normalized : ["."];
  const ctx = { root: abs, stack: actualStack, rtlCapable: env.rtlCapable, locales, i18nLibs: detectI18nLibrary(abs), files, changed: normalized, parsed: new Map() };
  const modules = [style, ...(["expo", "rn"].includes(actualStack) ? [rn] : [web, ...(actualStack === "nextjs" ? [nextjs] : [])])];
  ctx.hasReducedMotion = files.some((file) => {
    if (!/\.css$/i.test(file)) return false;
    try { return /prefers-reduced-motion/.test(readFileSync(join(abs, file), "utf8")); }
    catch { return false; }
  });
  for (const file of files) {
    if (!supported.test(file)) { env.limits.push(`${file}: skipped unsupported file type.`); continue; }
    if (changedSet.size && !changedSet.has(file)) continue;
    let source;
    try { source = readFileSync(join(abs, file), "utf8"); }
    catch (e) { env.limits.push(`${file}: could not read (${e.message}).`); continue; }
    let ast = null;
    if (sourceExt.test(file)) {
      try { ast = parser.parse(source, { sourceType: "unambiguous", plugins: ["jsx", "typescript"] }); }
      catch (e) { env.limits.push(`${file}: could not parse (${e.message}).`); continue; }
      ctx.parsed.set(file, ast);
    }
    for (const mod of modules) for (const finding of mod.checkFile({ file, source, ast, ctx })) {
      const rule = mod.RULES.find((r) => r.id === finding.ruleId);
      addEvidence(env, { kind: "static", ...finding, guardrail: rule.guardrail, file }, "S");
    }
  }
  for (const mod of modules) if (mod.checkProject) for (const finding of mod.checkProject(ctx)) {
    const rule = mod.RULES.find((r) => r.id === finding.ruleId);
    addEvidence(env, { kind: "static", ...finding, guardrail: rule.guardrail }, "S");
  }
  return env;
}

async function main() {
  const args = parseFlags(process.argv.slice(2), flags);
  const env = await audit(args);
  writeEnvelope(env, args.out);
  return findingsExit(env, args.failOn);
}
if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) runMain(main);
