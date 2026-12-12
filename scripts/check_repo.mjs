#!/usr/bin/env node
// Maintainer check, no dependencies: node scripts/check_repo.mjs
// Fails on broken relative links/anchors, undefined source IDs, unused source IDs, missing frontmatter fields.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, normalize, relative } from "node:path";
import { fileURLToPath } from "node:url";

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

const sources = read(join(root, "references/sources.md"));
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

const skill = read(join(root, "SKILL.md"));
for (const k of ["name:", "description:", "license:", "version:"]) if (!skill.slice(0, 800).includes(k)) errors.push(`SKILL.md frontmatter missing ${k}`);
const ver = skill.match(/version:\s*"([^"]+)"/)?.[1];
const log = existsSync(join(root, "CHANGELOG.md")) ? read(join(root, "CHANGELOG.md")) : "";
if (ver && !log.includes(`## ${ver}`)) errors.push(`CHANGELOG.md has no entry for ${ver}`);

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`ok: ${md.length} markdown files, ${defined.size} sources, version ${ver}`);
