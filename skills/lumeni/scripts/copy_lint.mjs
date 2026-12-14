#!/usr/bin/env node
// Lumeni copy linter. Zero dependencies.
// Usage: node skills/lumeni/scripts/copy_lint.mjs --root <dir> [--locales auto|ar,fr,en]
//          [--base en] [--glossary glossary.json] [--out copy.json] [--fail-on-findings measured|any]
// Reads locale JSON, flat YAML, and plain object-literal .js/.ts message files.
// It does not assign severity. French plural "many" is not required: no i18n library is bundled,
// so there is no CLDR version to check. Arabic plurals still expect zero, one, two, few, many, other.
import { readFileSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve, basename } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createEnvelope, addEvidence, writeEnvelope, findingsExit, runMain, UsageError } from "./lib/evidence.mjs";
import { parseFlags } from "./lib/args.mjs";
import { walk, detectLocales, detectI18nLibrary, LOCALE_DIRS } from "./lib/detect.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const PATTERNS = JSON.parse(readFileSync(join(HERE, "copy_patterns.json"), "utf8"));

// Same shape as detect.mjs (not exported there). Language subtag only: en-US and en_US are "en".
const LOCALE_RE = /^([a-z]{2,3})(?:[-_][A-Za-z]{2,4})?$/;
const MESSAGE_EXT = /\.(json|ya?ml|ts|js)$/;
const SOURCE_EXT = /\.(jsx?|tsx?)$/;
// A 30% expansion is normal. Flag a short control only when the translation is both
// more than twice the base (the upper band the copy guide calls out) and long enough
// to overflow a button or tab (32 characters).
const LENGTH_RATIO = 2;
const LENGTH_MIN = 32;

// "err" as a raw substring matches transferReceived (…erR…) and referral.
// Split dotted paths and camelCase, then accept only an error token.
export function isErrorKey(key) {
  return String(key).split(".").some((segment) =>
    segment.split(/(?=[A-Z])/).some((token) => /^(?:errors?|err|fails?|failed|failure|failures)$/i.test(token)),
  );
}
const SHORT_KEY = /button|btn|cta|tab|label/i;
const NBSP = new Set(["\u00A0", "\u202F"]);
const AR_PLURAL = ["zero", "one", "two", "few", "many", "other"];
const AR_PLURAL_WARN = new Set(["two", "few", "many"]);
const TU = /\b(tu|ton|ta|tes|toi)\b/;
const VOUS = /\b(vous|votre|vos)\b/;

export const RULES = Object.freeze([
  { id: "copy:missing-key", status: "measured", guardrail: "LUM-COPY-01", summary: "Key present in the base locale and missing in another, or the reverse" },
  { id: "copy:untranslated", status: "candidate", guardrail: "LUM-COPY-01", summary: "Non-base value identical to the base value, longer than 3 characters, and not an allowlisted brand" },
  { id: "copy:placeholder-mismatch", status: "measured", guardrail: "LUM-COPY-01", summary: "Placeholder set differs from the base locale for the same key" },
  { id: "copy:plural-categories", status: "measured", guardrail: "LUM-COPY-01", summary: "ICU plural is missing other, or an Arabic plural is missing a CLDR category" },
  { id: "copy:concatenation", status: "candidate", guardrail: "LUM-COPY-01", summary: "Source joins t() calls with + or a template literal" },
  { id: "copy:ar-latin-punct", status: "measured", guardrail: "LUM-COPY-01", summary: "Latin comma, semicolon, or question mark in Arabic text" },
  { id: "copy:ar-mixed-digits", status: "measured", guardrail: "LUM-COPY-01", summary: "ASCII digits mixed with Arabic-Indic digits, or Arabic-Indic mixed with Eastern Arabic-Indic" },
  { id: "copy:fr-nbsp", status: "measured", guardrail: "LUM-COPY-01", summary: "French punctuation or guillemets without U+00A0 or U+202F" },
  { id: "copy:fr-register", status: "candidate", guardrail: "LUM-COPY-01", summary: "French tu and vous forms in the same locale" },
  { id: "copy:suspect-phrase", status: "candidate", guardrail: "LUM-COPY-01", summary: "Phrase from the per-language suspect list" },
  { id: "copy:error-no-action", status: "candidate", guardrail: "LUM-COPY-01", summary: "Error value with no action verb and no second sentence" },
  { id: "copy:exclaim-error", status: "candidate", guardrail: "LUM-COPY-01", summary: "Exclamation mark in an error value" },
  { id: "copy:length-risk", status: "candidate", guardrail: "LUM-COPY-01", summary: "Short control text more than twice the base locale and at least 32 characters" },
]);

const RULE_BY_ID = new Map(RULES.map((r) => [r.id, r]));

const FLAG_SPEC = {
  "--root": { key: "root", type: "string", required: true },
  "--locales": { key: "locales", type: "string", default: "auto" },
  "--base": { key: "base", type: "string", default: "en" },
  "--glossary": { key: "glossary", type: "string" },
  "--out": { key: "out", type: "string" },
  "--fail-on-findings": { key: "failOn", type: "string", choices: ["measured", "any"] },
};

for (const p of PATTERNS.suspects || []) {
  if (p.kind !== "phrase" && p.kind !== "regex") throw new Error(`copy_patterns.json: bad kind for ${p.pattern}`);
  if (p.kind === "regex") new RegExp(p.lang === "ar" ? normalizeArabic(p.pattern) : p.pattern, "iu");
}

export function normalizeArabic(text) {
  return String(text).replace(/[أإآ]/g, "ا").replace(/[\u064B-\u0652]/g, "").replace(/\u0640/g, "");
}

function foldLatin(text) {
  return String(text).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function codePoints(text) {
  return [...String(text)];
}

// {{name}}, {name} / {name, ...}, and %s / %1$s. Comparison is a multiset.
export function extractPlaceholders(value) {
  const found = [];
  let s = String(value).replace(/\{\{\s*([A-Za-z_][\w]*)\s*\}\}/g, (_, name) => {
    found.push(`{{${name}}}`);
    return " ";
  });
  s = s.replace(/%(?:\d+\$)?s/g, () => {
    found.push("%s");
    return " ";
  });
  s.replace(/\{\s*([A-Za-z_][\w]*)\s*(?:,|\})/g, (_, name) => {
    found.push(`{${name}}`);
    return "";
  });
  found.sort();
  return found;
}

// A colon between digits (14:30, 16:9) or in a scheme (https://) is not French clause punctuation.
function colonSkipsSpacing(chars, index) {
  const prev = chars[index - 1];
  const next = chars[index + 1];
  if (next === "/" && chars[index + 2] === "/") return true;
  return Boolean(prev && next && /\d/.test(prev) && /\d/.test(next));
}

export function frenchSpacingIssues(value) {
  const chars = codePoints(value);
  const issues = [];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if (";:!?".includes(c)) {
      if (c === ":" && colonSkipsSpacing(chars, i)) continue;
      if (i > 0 && !NBSP.has(chars[i - 1])) issues.push(`before ${c}`);
    } else if (c === "«") {
      if (i + 1 >= chars.length || !NBSP.has(chars[i + 1])) issues.push("after «");
    } else if (c === "»") {
      if (i === 0 || !NBSP.has(chars[i - 1])) issues.push("before »");
    }
  }
  return issues;
}

// ASCII with Arabic-Indic (U+0660), or Arabic-Indic with Eastern Arabic-Indic (U+06F0).
// ASCII mixed only with Eastern Arabic-Indic is not this rule.
export function digitMix(value) {
  const ascii = /[0-9]/.test(value);
  const indic = /[\u0660-\u0669]/.test(value);
  const eastern = /[\u06F0-\u06F9]/.test(value);
  const mixes = [];
  if (ascii && indic) mixes.push("ASCII and Arabic-Indic");
  if (indic && eastern) mixes.push("Arabic-Indic and Eastern Arabic-Indic");
  return mixes;
}

function isArabicLetter(ch) {
  return /\p{L}/u.test(ch) && /\p{Script=Arabic}/u.test(ch);
}

function neighborLetter(chars, index, step) {
  for (let j = index + step; j >= 0 && j < chars.length; j += step) {
    const c = chars[j];
    if (c === " " || c === "\t" || c === "\u00A0" || c === "\u202F") continue;
    return isArabicLetter(c);
  }
  return false;
}

export function latinPunctInArabic(value) {
  const chars = codePoints(value);
  const issues = [];
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    if ((c === "," || c === ";") && neighborLetter(chars, i, -1) && neighborLetter(chars, i, 1)) issues.push(c);
    else if (c === "?" && neighborLetter(chars, i, -1)) issues.push("?");
  }
  return issues;
}

function icuPlurals(value) {
  const out = [];
  const re = /\{\s*[A-Za-z_][\w]*\s*,\s*plural\s*,/g;
  let m;
  while ((m = re.exec(value))) {
    let depth = 0;
    let end = m.index;
    for (let i = m.index; i < value.length; i++) {
      if (value[i] === "{") depth++;
      else if (value[i] === "}") {
        depth--;
        if (depth === 0) { end = i + 1; break; }
      }
    }
    const body = value.slice(m.index, end);
    const cats = new Set();
    for (const cm of body.matchAll(/(?:^|[^A-Za-z])(zero|one|two|few|many|other)\s*\{/g)) cats.add(cm[1]);
    out.push(cats);
  }
  return out;
}

function pluralMessage(locale, key, value) {
  const messages = [];
  for (const cats of icuPlurals(value)) {
    const missing = locale === "ar"
      ? AR_PLURAL.filter((c) => !cats.has(c))
      : (cats.has("other") ? [] : ["other"]);
    if (!missing.length) continue;
    const warn = missing.filter((c) => AR_PLURAL_WARN.has(c));
    const hard = missing.filter((c) => !AR_PLURAL_WARN.has(c));
    if (locale === "ar" && warn.length && !hard.length) {
      messages.push(`Arabic plural for "${key}" is missing ${missing.join(", ")}; missing two, few or many is a warning and the result stays measured.`);
    } else if (locale === "ar" && warn.length) {
      messages.push(`Plural for "${key}" in ar is missing ${missing.join(", ")}; missing two, few or many is a warning and the result stays measured.`);
    } else {
      messages.push(`Plural for "${key}" in ${locale} is missing ${missing.join(", ")}.`);
    }
  }
  return messages;
}

function hasSecondSentence(value) {
  const masked = String(value).replace(/\d+[.,]\d+/g, "0");
  const parts = masked.split(/[.!?؟۔]+/u).map((s) => s.trim()).filter(Boolean);
  return parts.length >= 2;
}

function tokensOf(lang, value) {
  const base = lang === "ar" ? normalizeArabic(value) : foldLatin(value);
  return base.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

function hasActionVerb(lang, value) {
  const verbs = PATTERNS.actionVerbs[lang] || PATTERNS.actionVerbs.en || [];
  const tokens = new Set(tokensOf(lang, value));
  const hay = lang === "ar" ? normalizeArabic(value) : foldLatin(value);
  for (const verb of verbs) {
    const v = lang === "ar" ? normalizeArabic(verb) : foldLatin(verb);
    if (!v) continue;
    if (v.includes(" ")) { if (hay.includes(v)) return true; }
    else if (tokens.has(v)) return true;
  }
  return false;
}

function suspectHits(lang, value) {
  const hits = [];
  const hay = lang === "ar" ? normalizeArabic(value) : value;
  for (const p of PATTERNS.suspects) {
    if (p.lang !== lang) continue;
    if (p.kind === "regex") {
      const source = lang === "ar" ? normalizeArabic(p.pattern) : p.pattern;
      // Fold before matching when asked. With the iu flag, \btes\b matches the last
      // three letters of êtes; accent-folding turns êtes into etes, which does not.
      const text = p.fold ? foldLatin(hay) : hay;
      let re;
      try { re = new RegExp(source, "iu"); } catch { continue; }
      if (re.test(text)) hits.push(p);
    } else {
      const needle = lang === "ar" ? normalizeArabic(p.pattern) : p.pattern.toLowerCase();
      const text = lang === "ar" ? hay : hay.toLowerCase();
      if (needle && text.includes(needle)) hits.push(p);
    }
  }
  return hits;
}

class Scan {
  constructor(text) {
    this.text = String(text).replace(/^\uFEFF/, "");
    this.i = 0;
    this.line = 1;
    this.col = 0;
  }
  get c() { return this.text[this.i]; }
  eof() { return this.i >= this.text.length; }
  bump(n = 1) {
    for (let k = 0; k < n && this.i < this.text.length; k++) {
      if (this.text[this.i] === "\n") { this.line++; this.col = 0; }
      else this.col++;
      this.i++;
    }
  }
  resync() {
    this.line = 1;
    this.col = 0;
    for (let k = 0; k < this.i; k++) {
      if (this.text[k] === "\n") { this.line++; this.col = 0; }
      else this.col++;
    }
  }
  skipWs() {
    while (!this.eof()) {
      const c = this.c;
      if (c === " " || c === "\t" || c === "\r" || c === "\n") this.bump();
      else break;
    }
  }
  skipWsComments() {
    while (!this.eof()) {
      const c = this.c;
      const n = this.text[this.i + 1];
      if (c === " " || c === "\t" || c === "\r" || c === "\n") { this.bump(); continue; }
      if (c === "/" && n === "/") {
        this.bump(2);
        while (!this.eof() && this.c !== "\n") this.bump();
        continue;
      }
      if (c === "/" && n === "*") {
        this.bump(2);
        while (!this.eof() && !(this.c === "*" && this.text[this.i + 1] === "/")) this.bump();
        if (!this.eof()) this.bump(2);
        continue;
      }
      break;
    }
  }
}

function parseJsonString(s) {
  if (s.c !== '"') throw new Error(`expected a string at line ${s.line}`);
  s.bump();
  let out = "";
  while (!s.eof()) {
    const c = s.c;
    if (c === '"') { s.bump(); return out; }
    if (c === "\\") {
      const n = s.text[s.i + 1];
      if (n === "u") {
        const hex = s.text.slice(s.i + 2, s.i + 6);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw new Error(`bad unicode escape at line ${s.line}`);
        out += String.fromCharCode(parseInt(hex, 16));
        s.bump(6);
        continue;
      }
      const map = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", "\\": "\\", '"': '"', "/": "/" };
      if (!(n in map)) throw new Error(`bad escape at line ${s.line}`);
      out += map[n];
      s.bump(2);
      continue;
    }
    if (c === "\n") throw new Error(`newline in string at line ${s.line}`);
    out += c;
    s.bump();
  }
  throw new Error("unterminated string");
}

function parseJsonLiteral(s) {
  if (s.text.startsWith("true", s.i)) { s.bump(4); return; }
  if (s.text.startsWith("false", s.i)) { s.bump(5); return; }
  if (s.text.startsWith("null", s.i)) { s.bump(4); return; }
  const m = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(s.text.slice(s.i));
  if (m && (s.c === "-" || (s.c >= "0" && s.c <= "9"))) { s.bump(m[0].length); return; }
  throw new Error(`unexpected ${s.c || "end"} at line ${s.line}`);
}

function parseJsonValue(s, path, keyLine, keyCol, messages) {
  s.skipWs();
  const c = s.c;
  if (c === '"') {
    const value = parseJsonString(s);
    if (path) putMessage(messages, { key: path, value, line: keyLine, column: keyCol });
    return;
  }
  if (c === "{") {
    s.bump();
    while (!s.eof()) {
      s.skipWs();
      if (s.c === "}") { s.bump(); return; }
      const line = s.line;
      const col = s.col;
      const key = parseJsonString(s);
      s.skipWs();
      if (s.c !== ":") throw new Error(`expected : at line ${s.line}`);
      s.bump();
      const child = path ? `${path}.${key}` : key;
      parseJsonValue(s, child, line, col, messages);
      s.skipWs();
      if (s.c === ",") {
        s.bump();
        s.skipWs();
        if (s.c === "}") throw new Error(`trailing comma at line ${s.line}`);
        continue;
      }
      if (s.c === "}") { s.bump(); return; }
      throw new Error(`expected , or } at line ${s.line}`);
    }
    throw new Error("unterminated object");
  }
  if (c === "[") {
    s.bump();
    let idx = 0;
    while (!s.eof()) {
      s.skipWs();
      if (s.c === "]") { s.bump(); return; }
      const line = s.line;
      const col = s.col;
      const child = path ? `${path}.${idx}` : String(idx);
      parseJsonValue(s, child, line, col, messages);
      idx++;
      s.skipWs();
      if (s.c === ",") {
        s.bump();
        s.skipWs();
        if (s.c === "]") throw new Error(`trailing comma at line ${s.line}`);
        continue;
      }
      if (s.c === "]") { s.bump(); return; }
      throw new Error(`expected , or ] at line ${s.line}`);
    }
    throw new Error("unterminated array");
  }
  parseJsonLiteral(s);
}

function putMessage(messages, msg) {
  const idx = messages.findIndex((m) => m.key === msg.key);
  if (idx >= 0) messages.splice(idx, 1);
  messages.push(msg);
}

function flattenStrings(value, prefix, into) {
  if (typeof value === "string") { if (prefix) into.set(prefix, value); return; }
  if (Array.isArray(value)) {
    value.forEach((v, i) => flattenStrings(v, prefix ? `${prefix}.${i}` : String(i), into));
    return;
  }
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) flattenStrings(v, prefix ? `${prefix}.${k}` : k, into);
  }
}

function parseJson(text) {
  let data;
  try { data = JSON.parse(text); }
  catch (e) { return { messages: [], problems: [`JSON was not parsed (${e.message})`] }; }
  const messages = [];
  try {
    const s = new Scan(text);
    parseJsonValue(s, "", 1, 0, messages);
    s.skipWs();
    if (!s.eof()) throw new Error(`trailing content at line ${s.line}`);
  } catch (e) {
    return { messages: [], problems: [`JSON line parser failed (${e.message})`] };
  }
  const expected = new Map();
  flattenStrings(data, "", expected);
  if (expected.size !== messages.length || messages.some((m) => expected.get(m.key) !== m.value)) {
    return { messages: [], problems: ["JSON line parser disagreed with JSON.parse, so this file was skipped"] };
  }
  return { messages, problems: [] };
}

function yamlScalar(raw) {
  if (raw.startsWith('"')) {
    if (raw.length < 2 || !raw.endsWith('"')) return null;
    return raw.slice(1, -1).replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  }
  if (raw.startsWith("'")) {
    if (raw.length < 2 || !raw.endsWith("'")) return null;
    return raw.slice(1, -1).replace(/''/g, "'");
  }
  const hash = raw.search(/\s+#/);
  return (hash >= 0 ? raw.slice(0, hash) : raw).trim();
}

function parseYaml(text) {
  const messages = [];
  const problems = [];
  const lines = String(text).replace(/^\uFEFF/, "").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/\r$/, "");
    if (!line.trim() || /^\s*#/.test(line)) continue;
    const n = i + 1;
    if (/^\s/.test(line)) { problems.push(`line ${n} is indented, not a flat key: value`); continue; }
    const m = /^([^:#\s][^:]*?):\s*(.*)$/.exec(line);
    if (!m) { problems.push(`line ${n} is not a flat key: value`); continue; }
    const key = m[1].trim();
    const raw = m[2].trim();
    if (!key || raw === "" || raw === "|" || raw === ">" || raw === "|-" || raw === ">-" || /^[&*!\[{>]/.test(raw)) {
      problems.push(`line ${n} is not a flat key: value`);
      continue;
    }
    const value = yamlScalar(raw);
    if (value == null) { problems.push(`line ${n} has a quoted value that was not closed`); continue; }
    putMessage(messages, { key, value, line: n, column: 0 });
  }
  return { messages, problems };
}

function stripComments(src) {
  let out = "";
  let i = 0;
  let mode = "code";
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (mode === "code") {
      if (c === "/" && n === "/") { out += "  "; i += 2; mode = "line"; continue; }
      if (c === "/" && n === "*") { out += "  "; i += 2; mode = "block"; continue; }
      if (c === "'" || c === '"' || c === "`") { out += c; i++; mode = c; continue; }
      out += c;
      i++;
      continue;
    }
    if (mode === "line") {
      if (c === "\n") { out += "\n"; i++; mode = "code"; }
      else { out += " "; i++; }
      continue;
    }
    if (mode === "block") {
      if (c === "*" && n === "/") { out += "  "; i += 2; mode = "code"; }
      else { out += c === "\n" ? "\n" : " "; i++; }
      continue;
    }
    if (c === "\\" && n != null) { out += c + n; i += 2; continue; }
    out += c;
    i++;
    if (c === mode) mode = "code";
    else if (c === "\n" && mode !== "`") mode = "code";
  }
  return out;
}

function parseJsString(scan) {
  const q = scan.c;
  if (q !== "'" && q !== '"' && q !== "`") return { dynamic: true };
  scan.bump();
  let out = "";
  let dynamic = false;
  while (!scan.eof()) {
    const c = scan.c;
    const n = scan.text[scan.i + 1];
    if (c === "\\" && n != null) {
      const map = { n: "\n", r: "\r", t: "\t", "\\": "\\", "'": "'", '"': '"', "`": "`" };
      if (!dynamic) out += n in map ? map[n] : n;
      scan.bump(2);
      continue;
    }
    if (q === "`" && c === "$" && n === "{") {
      dynamic = true;
      scan.bump(2);
      let depth = 1;
      while (!scan.eof() && depth > 0) {
        const cc = scan.c;
        if (cc === "'" || cc === '"' || cc === "`") { parseJsString(scan); continue; }
        if (cc === "{") depth++;
        else if (cc === "}") depth--;
        scan.bump();
      }
      continue;
    }
    if (c === q) { scan.bump(); return dynamic ? { dynamic: true } : { value: out }; }
    if (c === "\n" && q !== "`") return { dynamic: true };
    if (!dynamic) out += c;
    scan.bump();
  }
  return { dynamic: true };
}

function parseJsKey(scan) {
  scan.skipWsComments();
  if (scan.c === "'" || scan.c === '"' || scan.c === "`") {
    const line = scan.line;
    const column = scan.col;
    const s = parseJsString(scan);
    if (s.dynamic || s.value == null) return null;
    return { key: s.value, line, column };
  }
  if (/[A-Za-z_$]/.test(scan.c || "")) {
    const line = scan.line;
    const column = scan.col;
    let key = "";
    while (!scan.eof() && /[\w$]/.test(scan.c)) { key += scan.c; scan.bump(); }
    return { key, line, column };
  }
  return null;
}

function skipJsValue(scan) {
  let depth = 0;
  while (!scan.eof()) {
    const c = scan.c;
    const n = scan.text[scan.i + 1];
    if (c === "'" || c === '"' || c === "`") { parseJsString(scan); continue; }
    if (c === "/" && n === "/") { scan.bump(2); while (!scan.eof() && scan.c !== "\n") scan.bump(); continue; }
    if (c === "/" && n === "*") {
      scan.bump(2);
      while (!scan.eof() && !(scan.c === "*" && scan.text[scan.i + 1] === "/")) scan.bump();
      if (!scan.eof()) scan.bump(2);
      continue;
    }
    if (c === "(" || c === "[" || c === "{") { depth++; scan.bump(); continue; }
    if (c === ")" || c === "]" || c === "}") {
      if (depth === 0) return;
      depth--;
      scan.bump();
      continue;
    }
    if (c === "," && depth === 0) return;
    scan.bump();
  }
}

function parseJsObject(scan, prefix, messages, problems) {
  scan.bump();
  while (!scan.eof()) {
    scan.skipWsComments();
    if (scan.c === "}") { scan.bump(); return; }
    const keyInfo = parseJsKey(scan);
    if (!keyInfo) {
      problems.push(`line ${scan.line}: key is not a plain string or identifier`);
      skipJsValue(scan);
      scan.skipWsComments();
      if (scan.c === ",") scan.bump();
      continue;
    }
    scan.skipWsComments();
    if (scan.c === "?") scan.bump();
    scan.skipWsComments();
    if (scan.c !== ":") {
      problems.push(`line ${scan.line}: expected : after "${keyInfo.key}"`);
      return;
    }
    scan.bump();
    const path = prefix ? `${prefix}.${keyInfo.key}` : keyInfo.key;
    scan.skipWsComments();
    if (scan.c === "{") parseJsObject(scan, path, messages, problems);
    else if (scan.c === "'" || scan.c === '"' || scan.c === "`") {
      const s = parseJsString(scan);
      if (s.dynamic || s.value == null) problems.push(`dynamic value at "${path}" was not read`);
      else putMessage(messages, { key: path, value: s.value, line: keyInfo.line, column: keyInfo.column });
    } else {
      problems.push(`dynamic value at "${path}" was not read`);
      skipJsValue(scan);
    }
    scan.skipWsComments();
    if (scan.c === ",") { scan.bump(); continue; }
    if (scan.c === "}") { scan.bump(); return; }
    problems.push(`line ${scan.line}: expected , or }`);
    return;
  }
}

function parseJs(text) {
  const messages = [];
  const problems = [];
  const stripped = stripComments(text);
  const m = /export\s+default|module\.exports\s*=/.exec(stripped);
  if (!m) return { messages, problems: ["no export default or module.exports object literal"] };
  const scan = new Scan(text);
  scan.i = m.index + m[0].length;
  scan.resync();
  scan.skipWsComments();
  if (scan.c !== "{") return { messages, problems: ["the exported value is not an object literal"] };
  parseJsObject(scan, "", messages, problems);
  return { messages, problems };
}

export function parseMessageFile(filename, text) {
  const name = String(filename).replace(/\\/g, "/");
  if (name.endsWith(".json")) return parseJson(text);
  if (/\.ya?ml$/.test(name)) return parseYaml(text);
  if (/\.(js|ts)$/.test(name)) return parseJs(text);
  return { messages: [], problems: ["unsupported message file"] };
}

function lineAt(src, index) {
  let line = 1;
  for (let i = 0; i < index && i < src.length; i++) if (src[i] === "\n") line++;
  return line;
}

function templateBodies(src) {
  const out = [];
  let i = 0;
  let mode = "code";
  let start = -1;
  while (i < src.length) {
    const c = src[i];
    const n = src[i + 1];
    if (mode === "code") {
      if (c === "'" || c === '"') { mode = c; i++; continue; }
      if (c === "`") { mode = "tpl"; start = i; i++; continue; }
      i++;
      continue;
    }
    if (mode === "'" || mode === '"') {
      if (c === "\\" && n != null) { i += 2; continue; }
      if (c === mode) mode = "code";
      i++;
      continue;
    }
    if (c === "\\" && n != null) { i += 2; continue; }
    if (c === "`") { out.push({ start, end: i + 1 }); mode = "code"; i++; continue; }
    i++;
  }
  return out;
}

// Single-line t() with no nested parentheses, or a template that joins two t() calls
// or one t() call and a literal word outside ${} expressions.
export function findConcatenation(source) {
  const src = stripComments(source);
  const found = new Set();
  const call = /\bt\s*\([^()\n]*\)/g;
  let m;
  while ((m = call.exec(src))) {
    if (/^\s*\+/.test(src.slice(m.index + m[0].length))) found.add(lineAt(src, m.index));
  }
  for (const tpl of templateBodies(src)) {
    const body = src.slice(tpl.start, tpl.end);
    const calls = [...body.matchAll(/\bt\s*\([^()\n]*\)/g)];
    if (calls.length >= 2) { found.add(lineAt(src, tpl.start)); continue; }
    if (calls.length === 1) {
      const rest = body.replace(/\bt\s*\([^()\n]*\)/g, " ").replace(/\$\{[^{}]*\}/g, " ");
      if (/[\p{L}]{2,}/u.test(rest)) found.add(lineAt(src, tpl.start));
    }
  }
  return [...found].sort((a, b) => a - b);
}

function localeOf(rel) {
  const parts = rel.split("/");
  const i = parts.findIndex((p) => LOCALE_DIRS.includes(p));
  if (i < 0) return { dir: false, locale: null };
  if (!MESSAGE_EXT.test(rel)) return { dir: false, locale: null };
  const rest = parts.slice(i + 1);
  if (!rest.length) return { dir: true, locale: null };
  const cand = rest.length > 1 ? rest[0] : basename(rest[0]).replace(/\.(json|ya?ml|ts|js|mjs|cjs)$/, "");
  const m = cand.match(LOCALE_RE);
  return { dir: true, locale: m ? m[1].toLowerCase() : null };
}

function loadAllow(path) {
  if (!path) return new Set();
  const abs = resolve(path);
  if (!existsSync(abs)) throw new UsageError(`Glossary not found: ${path}`);
  let data;
  try { data = JSON.parse(readFileSync(abs, "utf8")); }
  catch { throw new UsageError(`Glossary is not valid JSON: ${path}`); }
  const list = Array.isArray(data) ? data : data?.allow || data?.allowlist;
  if (!Array.isArray(list) || !list.every((x) => typeof x === "string")) {
    throw new UsageError("Glossary must be a JSON array of strings, or an object with allow or allowlist");
  }
  return new Set(list);
}

function parseLocaleFlag(flag) {
  if (!flag || flag === "auto") return null;
  const codes = flag.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (!codes.length) throw new UsageError("--locales needs auto or a comma-separated list of language codes");
  for (const c of codes) if (!/^[a-z]{2,3}$/.test(c)) throw new UsageError(`--locales code "${c}" is not a two- or three-letter language`);
  return [...new Set(codes)];
}

function standingLimits(root) {
  const libs = detectI18nLibrary(root);
  const libNote = libs.length
    ? `Detected i18n libraries (${libs.join(", ")}). Their CLDR data was not read, so French plural category many is not required.`
    : "No i18n library in package.json. French plural category many is not required, because no bundled CLDR version can be checked.";
  return [
    "Concatenation matching is a regex for a single-line t() call with no nested parentheses, plus template literals. Comments are ignored.",
    "YAML other than one flat key: value per line is reported here and not fully read.",
    "JavaScript and TypeScript message files are not executed. The first export default or module.exports object literal of plain strings is read.",
    libNote,
  ];
}

function pushFinding(findings, entry) {
  const stamp = `${entry.ruleId}\0${entry.file}\0${entry.line}\0${entry.message}`;
  if (findings.some((f) => `${f.ruleId}\0${f.file}\0${f.line}\0${f.message}` === stamp)) return;
  findings.push(entry);
}

function checkBundle(byLocale, base, allow, findings) {
  const locales = [...byLocale.keys()].sort();
  const baseMap = byLocale.get(base) || new Map();
  for (const [key, msg] of baseMap) {
    const missing = locales.filter((l) => l !== base && !byLocale.get(l).has(key));
    if (!missing.length) continue;
    pushFinding(findings, {
      ruleId: "copy:missing-key", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value,
      message: `Key "${key}" is in ${base} but missing in ${missing.join(", ")}.`,
    });
  }
  for (const locale of locales) {
    if (locale === base) continue;
    const map = byLocale.get(locale);
    for (const [key, msg] of map) {
      if (baseMap.has(key)) continue;
      pushFinding(findings, {
        ruleId: "copy:missing-key", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value,
        message: `Key "${key}" is in ${locale} but missing in ${base}.`,
      });
    }
  }
  for (const locale of locales) {
    if (locale === base) continue;
    const map = byLocale.get(locale);
    for (const [key, msg] of map) {
      const baseMsg = baseMap.get(key);
      if (!baseMsg) continue;
      if (msg.value === baseMsg.value && codePoints(msg.value).length > 3 && !allow.has(msg.value)) {
        pushFinding(findings, {
          ruleId: "copy:untranslated", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value,
          message: `The ${locale} value for "${key}" is identical to ${base} and longer than 3 characters.`,
        });
      }
      const a = extractPlaceholders(baseMsg.value);
      const b = extractPlaceholders(msg.value);
      if (a.join("\0") !== b.join("\0")) {
        pushFinding(findings, {
          ruleId: "copy:placeholder-mismatch", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value,
          message: `Placeholders for "${key}" in ${locale} are ${JSON.stringify(b)} and in ${base} are ${JSON.stringify(a)}.`,
        });
      }
      if (SHORT_KEY.test(key)) {
        const baseLen = codePoints(baseMsg.value).length;
        const len = codePoints(msg.value).length;
        if (baseLen > 0 && len >= LENGTH_MIN && len > baseLen * LENGTH_RATIO) {
          pushFinding(findings, {
            ruleId: "copy:length-risk", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value,
            message: `The ${locale} text for "${key}" is ${len} characters, more than twice the ${base} text (${baseLen}) and at least ${LENGTH_MIN}.`,
          });
        }
      }
    }
  }
  for (const locale of locales) {
    for (const [key, msg] of byLocale.get(locale)) {
      for (const message of pluralMessage(locale, key, msg.value)) {
        pushFinding(findings, {
          ruleId: "copy:plural-categories", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value, message,
        });
      }
      const punct = latinPunctInArabic(msg.value);
      if (punct.length) {
        pushFinding(findings, {
          ruleId: "copy:ar-latin-punct", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value,
          message: `Arabic text for "${key}" uses Latin punctuation (${[...new Set(punct)].join(" ")}).`,
        });
      }
      const mixes = digitMix(msg.value);
      if (mixes.length) {
        pushFinding(findings, {
          ruleId: "copy:ar-mixed-digits", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value,
          message: `The value for "${key}" mixes digit systems (${mixes.join("; ")}).`,
        });
      }
      if (locale === "fr") {
        const spacing = frenchSpacingIssues(msg.value);
        if (spacing.length) {
          pushFinding(findings, {
            ruleId: "copy:fr-nbsp", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value,
            message: `French text for "${key}" needs U+00A0 or U+202F ${spacing.slice(0, 4).join(", ")}.`,
          });
        }
      }
      for (const hit of suspectHits(locale, msg.value)) {
        pushFinding(findings, {
          ruleId: "copy:suspect-phrase", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value,
          message: `A ${hit.lang} suspect phrase in "${key}" needs a human rewrite (${hit.note}).`,
        });
      }
      if (isErrorKey(key)) {
        if (msg.value.includes("!")) {
          pushFinding(findings, {
            ruleId: "copy:exclaim-error", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value,
            message: `The error value for "${key}" contains an exclamation mark.`,
          });
        }
        if (!hasSecondSentence(msg.value) && !hasActionVerb(locale, msg.value)) {
          pushFinding(findings, {
            ruleId: "copy:error-no-action", file: msg.file, line: msg.line, column: msg.column, key, snippet: msg.value,
            message: `The error value for "${key}" has no action verb and no second sentence.`,
          });
        }
      }
    }
  }
  const fr = byLocale.get("fr");
  if (fr) {
    let tu = null;
    let vous = null;
    for (const [key, msg] of fr) {
      const folded = foldLatin(msg.value);
      if (!tu && TU.test(folded)) tu = { key, msg };
      if (!vous && VOUS.test(folded)) vous = { key, msg };
    }
    if (tu && vous) {
      const at = tu.msg.line >= vous.msg.line ? tu : vous;
      pushFinding(findings, {
        ruleId: "copy:fr-register", file: at.msg.file, line: at.msg.line, column: at.msg.column, key: at.key, snippet: at.msg.value,
        message: `French strings mix tu (${tu.key}) and vous (${vous.key}).`,
      });
    }
  }
}

export function lint({ root, locales = "auto", base = "en", glossary = null } = {}) {
  if (!root) throw new UsageError("--root is required");
  const abs = resolve(root);
  if (!existsSync(abs) || !statSync(abs).isDirectory()) throw new UsageError(`--root is not a directory: ${root}`);
  const baseCode = String(base).trim().toLowerCase();
  if (!/^[a-z]{2,3}$/.test(baseCode)) throw new UsageError("--base must be a language code such as en");
  const requested = parseLocaleFlag(locales);
  const allow = loadAllow(glossary);
  const limits = standingLimits(abs);
  const files = walk(abs).sort();
  const detected = detectLocales(abs, files).map((d) => d.code).sort();
  const byLocale = new Map();
  const messageFiles = [];

  for (const rel of files) {
    const info = localeOf(rel);
    if (!info.dir) continue;
    if (!info.locale) {
      limits.push(`${rel}: file is under a locale directory but its name is not a locale code, so it was not read.`);
      continue;
    }
    if (requested && !requested.includes(info.locale)) continue;
    let text;
    try { text = readFileSync(join(abs, rel), "utf8"); }
    catch (e) { limits.push(`${rel}: could not be read (${e.message}).`); continue; }
    const parsed = parseMessageFile(rel, text);
    for (const problem of parsed.problems) limits.push(`${rel}: ${problem}`);
    messageFiles.push(rel);
    if (!byLocale.has(info.locale)) byLocale.set(info.locale, new Map());
    const map = byLocale.get(info.locale);
    for (const msg of parsed.messages) {
      if (map.has(msg.key)) limits.push(`${rel}: duplicate key "${msg.key}" kept the earlier value.`);
      else map.set(msg.key, { ...msg, file: rel });
    }
  }

  const foundCodes = [...byLocale.keys()].sort();
  if (!requested && detected.join(",") !== foundCodes.join(",")) {
    limits.push(`detectLocales reported ${detected.join(", ") || "none"}; parsed message files use ${foundCodes.join(", ") || "none"}.`);
  }
  const codes = requested ? requested : foundCodes;
  for (const code of codes) {
    if (!byLocale.has(code)) {
      byLocale.set(code, new Map());
      limits.push(code === baseCode ? `No message file for base locale ${code}.` : `No message file for locale ${code}.`);
    }
  }
  if (!codes.length) limits.push("No locale message files were found.");

  const findings = [];
  if (codes.length) checkBundle(byLocale, baseCode, allow, findings);

  const seenSource = new Set(messageFiles);
  for (const rel of files) {
    if (!SOURCE_EXT.test(rel) || seenSource.has(rel)) continue;
    let text;
    try { text = readFileSync(join(abs, rel), "utf8"); }
    catch { continue; }
    const srcLines = text.split(/\n/);
    for (const line of findConcatenation(text)) {
      pushFinding(findings, {
        ruleId: "copy:concatenation", file: rel, line, column: 0, snippet: (srcLines[line - 1] || "").trim(),
        message: "Source joins a t() call with + or a template literal on this line.",
      });
    }
  }

  findings.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line || (a.column ?? 0) - (b.column ?? 0) || a.ruleId.localeCompare(b.ruleId) || a.message.localeCompare(b.message));
  const env = createEnvelope({
    tool: "lumeni copy_lint",
    target: root,
    extra: { locales: [...codes].sort(), base: baseCode },
    limits,
  });
  env.scope = ["."];
  for (const f of findings) {
    const rule = RULE_BY_ID.get(f.ruleId);
    addEvidence(env, {
      kind: "copy",
      status: rule.status,
      ruleId: f.ruleId,
      guardrail: rule.guardrail,
      file: f.file,
      line: f.line,
      column: f.column ?? 0,
      message: f.message,
      snippet: f.snippet ?? "",
      ...(f.key ? { key: f.key } : {}),
    }, "C");
  }
  return env;
}

async function main() {
  const args = parseFlags(process.argv.slice(2), FLAG_SPEC);
  const env = lint({ root: args.root, locales: args.locales, base: args.base, glossary: args.glossary });
  writeEnvelope(env, args.out);
  return findingsExit(env, args.failOn);
}

const isMain = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isMain) runMain(main);
