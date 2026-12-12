// Stack, locale and direction detection shared by static_audit, copy_lint and ship-check.
// Mirrors the tables in SKILL.md Step 2 and Step 3: change both together.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, basename } from "node:path";

export const SKIP_DIRS = new Set(["node_modules", ".git", ".next", "dist", "build", ".expo", "coverage", "android", "ios", ".turbo", "out"]);
export const LOCALE_DIRS = ["locales", "messages", "i18n", "translations", "lang"];
export const RTL_LANGS = ["ar", "he", "fa", "ur"];
export const I18N_DEPS = ["next-intl", "i18next", "react-i18next", "@lingui/core", "expo-localization", "react-intl", "next-i18next", "i18n-js"];

// Yields repo-relative POSIX paths.
export function walk(root, { exts = null, maxFiles = 20000 } = {}) {
  const out = [];
  const visit = (dir) => {
    for (const name of readdirSync(dir)) {
      if (out.length >= maxFiles) return;
      if (SKIP_DIRS.has(name)) continue;
      const p = join(dir, name);
      const st = statSync(p);
      if (st.isDirectory()) visit(p);
      else if (!exts || exts.some((e) => name.endsWith(e))) out.push(relative(root, p).replace(/\\/g, "/"));
    }
  };
  visit(root);
  return out;
}

export function readPackage(root) {
  const p = join(root, "package.json");
  if (!existsSync(p)) return null;
  try { return JSON.parse(readFileSync(p, "utf8")); } catch { return null; }
}

const deps = (pkg) => ({ ...(pkg?.dependencies || {}), ...(pkg?.devDependencies || {}), ...(pkg?.peerDependencies || {}) });

// Returns { stack: "nextjs"|"expo"|"rn"|"native-other"|"web", evidence: "file: reason" }.
export function detectStack(root) {
  const pkg = readPackage(root);
  const d = deps(pkg);
  if (d.next) return { stack: "nextjs", evidence: `package.json: dependency next ${d.next}` };
  if (d.expo) return { stack: "expo", evidence: `package.json: dependency expo ${d.expo}` };
  for (const f of ["app.json", "app.config.js", "app.config.ts"]) {
    const p = join(root, f);
    if (existsSync(p) && /["']?expo["']?\s*:/.test(readFileSync(p, "utf8"))) return { stack: "expo", evidence: `${f}: expo key` };
  }
  if (d["react-native"]) return { stack: "rn", evidence: `package.json: dependency react-native ${d["react-native"]} without expo` };
  if (existsSync(join(root, "pubspec.yaml"))) return { stack: "native-other", evidence: "pubspec.yaml" };
  if (readdirSync(root).some((n) => n.endsWith(".xcodeproj"))) return { stack: "native-other", evidence: "*.xcodeproj" };
  return { stack: "web", evidence: pkg ? "package.json: no next, expo or react-native" : "no package.json" };
}

const LOCALE_RE = /^([a-z]{2,3})(?:[-_][A-Za-z]{2,4})?$/;
// Locale codes from message files and folders, e.g. locales/ar.json, messages/fr/common.json, i18n/en-US.ts.
export function detectLocales(root, files = walk(root)) {
  const found = new Map();
  for (const f of files) {
    const parts = f.split("/");
    const i = parts.findIndex((p) => LOCALE_DIRS.includes(p));
    if (i < 0) continue;
    const rest = parts.slice(i + 1);
    const cand = rest.length > 1 ? rest[0] : basename(rest[0]).replace(/\.(json|ya?ml|ts|js|mjs|cjs)$/, "");
    const m = cand.match(LOCALE_RE);
    if (m) { const code = m[1].toLowerCase(); if (!found.has(code)) found.set(code, f); }
  }
  return [...found].map(([code, file]) => ({ code, file }));
}

export function detectI18nLibrary(root) {
  const d = deps(readPackage(root));
  return I18N_DEPS.filter((x) => x in d);
}

// "auto" -> true when any detected locale is right-to-left.
export function resolveRtlCapable(flag, locales) {
  if (flag === "true" || flag === true) return true;
  if (flag === "false" || flag === false) return false;
  return locales.some((l) => RTL_LANGS.includes(l.code));
}
