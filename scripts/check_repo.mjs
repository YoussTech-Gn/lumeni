#!/usr/bin/env node
// Maintainer check, no dependencies: node scripts/check_repo.mjs
// Fails on broken relative links/anchors, undefined source IDs, unused source IDs, missing frontmatter fields.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, dirname, normalize, relative } from "node:path";

const root = new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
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

const skill = read(join(root, "SKILL.md"));
for (const k of ["name:", "description:", "license:", "version:"]) if (!skill.slice(0, 800).includes(k)) errors.push(`SKILL.md frontmatter missing ${k}`);
const ver = skill.match(/version:\s*"([^"]+)"/)?.[1];
const log = existsSync(join(root, "CHANGELOG.md")) ? read(join(root, "CHANGELOG.md")) : "";
if (ver && !log.includes(`## ${ver}`)) errors.push(`CHANGELOG.md has no entry for ${ver}`);

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`ok: ${md.length} markdown files, ${defined.size} sources, version ${ver}`);
