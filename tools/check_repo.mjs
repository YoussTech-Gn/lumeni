#!/usr/bin/env node
// Maintainer check, no dependencies: node tools/check_repo.mjs
// Fails on broken relative links/anchors, undefined or unused source IDs, missing frontmatter fields,
// Markdown structure errors, payload leaks, word budgets and guardrail/rule-ID drift (docs/CONTRACTS.md).
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, normalize, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

// fileURLToPath decodes %20 and non-ASCII characters and handles Windows drive letters.
const root = fileURLToPath(new URL("..", import.meta.url));
const SKIP = new Set([".git", "node_modules"]);
const walk = (d) => readdirSync(d).flatMap((n) => SKIP.has(n) ? [] : (statSync(join(d, n)).isDirectory() ? walk(join(d, n)) : [join(d, n)]));
const files = walk(root);
const md = files.filter((f) => f.endsWith(".md"));
const read = (f) => readFileSync(f, "utf8");
const errors = [];
const slug = (h) => h.toLowerCase().replace(/[`*_]/g, "").replace(/[^\p{L}\p{N}\s-]/gu, "").trim().replace(/\s+/g, "-");

const anchors = new Map();
for (const f of md) anchors.set(f, new Set([...read(f).matchAll(/^#{1,6}\s+(.+)$/gm)].map((m) => slug(m[1]))));

for (const f of md) {
  for (const m of read(f).matchAll(/\]\(([^)\s]+)\)/g)) {
    const [target, frag] = m[1].split("#");
    if (/^[a-z]+:/i.test(target)) continue;
    const path = target ? normalize(join(dirname(f), target)) : f;
    if (!existsSync(path)) { errors.push(`${relative(root, f)}: broken link ${m[1]}`); continue; }
    if (frag && path.endsWith(".md") && !anchors.get(path)?.has(frag)) errors.push(`${relative(root, f)}: missing anchor #${frag} in ${relative(root, path)}`);
  }
}

const sources = read(join(root, "skills/lumeni/references/core/sources.md"));
const defined = new Set([...sources.matchAll(/^\| ([A-Z]{1,2}\d{2}) \|/gm)].map((m) => m[1]));
const used = new Set();
for (const f of md.filter((x) => !x.endsWith("sources.md") && !x.includes("RESEARCH_LOG"))) {
  for (const g of read(f).matchAll(/\[([A-Z]{1,2}\d{2}[^\]]*)\]/g)) for (const id of g[1].matchAll(/[A-Z]{1,2}\d{2}/g)) used.add(id[0]);
}
for (const id of used) if (!defined.has(id)) errors.push(`source ID ${id} used but not defined in sources.md`);
for (const id of defined) if (!used.has(id)) errors.push(`source ID ${id} defined but never cited`);

// Markdown structure: table rows after a blank line need a header + separator (else they render as text),
// and numbered H2 headings ("## N.") must count up from 1.
const stripFences = (t) => t.replace(/^```[\s\S]*?^```/gm, (m) => m.replace(/[^\n]/g, ""));
for (const f of md) {
  const lines = stripFences(read(f)).split("\n");
  for (let i = 1; i < lines.length; i++) {
    if (lines[i].startsWith("|") && lines[i - 1].trim() === "" && !/^\|[\s:|-]*-[\s:|-]*\|?\s*$/.test(lines[i + 1] || "")) errors.push(`${relative(root, f)}:${i + 1}: orphan table rows (no header/separator after a blank line)`);
  }
  const nums = lines.map((l) => l.match(/^## (\d+)\.\s/)?.[1]).filter(Boolean).map(Number);
  const start = nums[0] === 0 ? 0 : 1;
  if (nums.some((n, i) => n !== start + i)) errors.push(`${relative(root, f)}: numbered H2 headings must count up by one from ${start}, found ${nums.join(",")}`);
}

const skill = read(join(root, "skills/lumeni/SKILL.md"));
for (const k of ["name:", "description:", "license:", "version:"]) if (!skill.slice(0, 800).includes(k)) errors.push(`SKILL.md frontmatter missing ${k}`);
const ver = skill.match(/version:\s*"([^"]+)"/)?.[1];
const log = existsSync(join(root, "CHANGELOG.md")) ? read(join(root, "CHANGELOG.md")) : "";
if (ver && !log.includes(`## ${ver}`)) errors.push(`CHANGELOG.md has no entry for ${ver}`);

// Payload isolation: only skills/lumeni/ is installed, so nothing there may reveal bench answers or maintainer notes.
const SKILL_DIR = join(root, "skills/lumeni");
for (const f of files.filter((x) => x.startsWith(SKILL_DIR))) {
  const rel = relative(SKILL_DIR, f).replace(/\\/g, "/");
  if (/(^|\/)(bench|answers)(\/|$)|RESEARCH_LOG/.test(rel)) errors.push(`skills/lumeni/${rel}: maintainer file inside the installable payload`);
  if (/\.(md|mjs|json|html)$/.test(f) && !f.endsWith("package-lock.json") && /Seeded defects|bench\/answers/.test(read(f))) errors.push(`skills/lumeni/${rel}: mentions seeded defects or bench answers`);
}

// Word budgets (\S+ tokens outside fenced code).
const words = (t) => t.replace(/^```[\s\S]*?^```/gm, "").split(/\s+/).filter(Boolean).length;
const BUDGET = { body: 1800, description: 80, reference: 1500 };
const skillBody = skill.replace(/^---[\s\S]*?\n---/, "");
const desc = skill.match(/^description:\s*(.+)$/m)?.[1] ?? "";
const budgets = [`SKILL.md body ${words(skillBody)}/${BUDGET.body}`, `description ${words(desc)}/${BUDGET.description}`];
if (words(skillBody) > BUDGET.body) errors.push(`skills/lumeni/SKILL.md body is ${words(skillBody)} words (max ${BUDGET.body})`);
if (words(desc) > BUDGET.description) errors.push(`SKILL.md description is ${words(desc)} words (max ${BUDGET.description})`);
let largest = ["", 0];
for (const f of md.filter((x) => x.startsWith(join(SKILL_DIR, "references")))) {
  const n = words(read(f));
  if (n > largest[1] && !f.endsWith(join("core", "sources.md"))) largest = [relative(root, f), n];
  if (n > BUDGET.reference && !f.endsWith(join("core", "sources.md"))) errors.push(`${relative(root, f)} is ${n} words (max ${BUDGET.reference})`);
}
budgets.push(`largest reference ${largest[0]} ${largest[1]}/${BUDGET.reference} (core/sources.md exempt: never loaded by default)`);

// Router: every file it links must exist (covered by the link check) and the load table must stay in place.
for (const step of ["## Step 1: Mode", "## Step 2: Stack", "## Step 3: Language and market", "## Step 4: Capability tier", "## Load budget"]) if (!skill.includes(step)) errors.push(`SKILL.md router is missing "${step}"`);

// Guardrails and rule IDs.
const contractsPath = join(root, "docs/CONTRACTS.md");
const planned = new Map();
if (existsSync(contractsPath)) for (const m of read(contractsPath).matchAll(/^\| `((?:style|web|nextjs|rn|copy):[a-z0-9-]+)` \| (\w+) \| (measured|candidate) \| (LUM-[A-Z0-9]+-\d\d) \|/gm)) planned.set(m[1], { module: m[2], status: m[3], guardrail: m[4] });
const plannedChecks = existsSync(contractsPath) ? new Set([...read(contractsPath).matchAll(/^\| `([a-z-]+)` \| (?:measured|candidate) \| [\d.]+ \|/gm)].map((m) => m[1])) : new Set();
const scriptsDir = join(SKILL_DIR, "scripts");
const implemented = new Map();
const loadRules = async (path) => (await import(pathToFileURL(path).href)).RULES;
for (const ns of ["style", "web", "nextjs", "rn"]) {
  const p = join(scriptsDir, "rules", `${ns}.mjs`);
  if (existsSync(p)) for (const r of await loadRules(p) || []) implemented.set(r.id, { ...r, module: ns });
}
if (existsSync(join(scriptsDir, "copy_lint.mjs"))) for (const r of await loadRules(join(scriptsDir, "copy_lint.mjs")) || []) implemented.set(r.id, { ...r, module: "copy" });
for (const [id, r] of implemented) {
  const p = planned.get(id);
  if (!p) errors.push(`rule ${id} is implemented but not listed in docs/CONTRACTS.md §5`);
  else if (p.status !== r.status) errors.push(`rule ${id} status ${r.status} differs from docs/CONTRACTS.md (${p.status})`);
}
for (const ns of new Set([...implemented.values()].map((r) => r.module))) for (const [id, p] of planned) if (p.module === ns && !implemented.has(id)) errors.push(`rule ${id} is planned for ${ns} but not exported in its RULES`);
let probeChecks = plannedChecks;
const probePath = join(scriptsDir, "dom_probe.mjs");
if (existsSync(probePath)) {
  const { CHECKS } = await import(pathToFileURL(probePath).href);
  if (CHECKS) { probeChecks = new Set(CHECKS); for (const c of plannedChecks) if (!probeChecks.has(c)) errors.push(`probe check ${c} is in docs/CONTRACTS.md §6 but not in dom_probe CHECKS`); }
}
const guardPath = join(SKILL_DIR, "references/build/guardrails.md");
let guardCount = 0;
if (existsSync(guardPath)) {
  const g = read(guardPath);
  const blocks = g.split(/^\*\*(?=LUM-)/m).slice(1);
  for (const b of blocks) {
    const id = b.match(/^(LUM-[A-Z0-9]+-\d\d)/)?.[1];
    if (!id) continue;
    guardCount++;
    const check = b.match(/^Check: (.+)$/m)?.[1];
    if (!check) { errors.push(`guardrails.md: ${id} has no Check: line`); continue; }
    for (const ref of check.split(/,\s*(?=(?:static_audit|copy_lint|probe|manual):)/)) {
      const m = ref.trim().match(/^(static_audit|copy_lint|probe|manual):(.+)$/);
      if (!m) { errors.push(`guardrails.md: ${id} has an unknown check "${ref.trim()}"`); continue; }
      const [, tool, name] = m;
      if (tool === "manual") continue;
      if (tool === "probe" && !probeChecks.has(name)) errors.push(`guardrails.md: ${id} names probe:${name}, which is not a probe check`);
      if ((tool === "static_audit" || tool === "copy_lint") && !planned.has(name) && !implemented.has(name)) errors.push(`guardrails.md: ${id} names ${tool}:${name}, which is not a known rule ID`);
      if (tool === "copy_lint" && !name.startsWith("copy:")) errors.push(`guardrails.md: ${id} names copy_lint:${name}; copy_lint rules start with copy:`);
    }
  }
}

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`ok: ${md.length} markdown files, ${defined.size} sources, version ${ver}`);
console.log(`budgets: ${budgets.join("; ")}`);
console.log(`rules: ${planned.size} planned, ${implemented.size} implemented; ${guardCount} guardrails checked`);
