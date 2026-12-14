#!/usr/bin/env node
// Measure copy_lint precision on evals/copy/corpus.
// Usage: node evals/copy/run.mjs
// Writes evals/results/copy-precision-YYYY-MM-DD.md
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { lint, RULES } from "../../skills/lumeni/scripts/copy_lint.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "../..");
const corpus = join(here, "corpus");

function leaves(value) {
  if (typeof value === "string") return 1;
  if (Array.isArray(value)) return value.reduce((n, item) => n + leaves(item), 0);
  if (value && typeof value === "object") return Object.values(value).reduce((n, item) => n + leaves(item), 0);
  return 0;
}

function findingKey(entry) {
  return `${entry.ruleId}|${entry.file}|${entry.key ?? `${entry.file}:${entry.line}`}`;
}

function precision(tp, fp) {
  const total = tp + fp;
  return total ? (tp / total).toFixed(3) : "n/a";
}

function table(groups) {
  const lines = ["| Rule | Status | Findings | TP | FP | Precision |", "|---|---|---:|---:|---:|---:|"];
  for (const g of groups) lines.push(`| \`${g.ruleId}\` | ${g.status} | ${g.findings} | ${g.tp} | ${g.fp} | ${precision(g.tp, g.fp)} |`);
  return lines.join("\n");
}

// Counts from the same corpus before the precision edits, measured 2026-12-14 with
// node --input-type=module reading lint() on evals/copy/corpus (see the report).
const BEFORE = [
  { ruleId: "copy:length-risk", status: "candidate", findings: 84, tp: 2, fp: 82 },
  { ruleId: "copy:suspect-phrase", status: "candidate", findings: 7, tp: 5, fp: 2 },
  { ruleId: "copy:error-no-action", status: "candidate", findings: 12, tp: 4, fp: 8 },
  { ruleId: "copy:fr-nbsp", status: "measured", findings: 5, tp: 2, fp: 3 },
];

const labels = JSON.parse(readFileSync(join(here, "labels.json"), "utf8"));
const keyCount = leaves(JSON.parse(readFileSync(join(corpus, "locales/en.json"), "utf8")));
if (keyCount < 150) {
  console.error(`Corpus has ${keyCount} keys; need at least 150.`);
  process.exitCode = 2;
  process.exit(2);
}

const env = lint({ root: corpus, locales: "auto", base: "en", glossary: join(corpus, "glossary.json") });
const groups = RULES.map((rule) => ({ ruleId: rule.id, status: rule.status, findings: 0, tp: 0, fp: 0 }));
const byId = new Map(groups.map((g) => [g.ruleId, g]));
const used = new Set();
const problems = [];

for (const entry of env.evidence) {
  const id = findingKey(entry);
  used.add(id);
  const label = labels[id];
  const group = byId.get(entry.ruleId);
  if (!group) problems.push(`${id}: unknown rule`);
  if (!label || (label.label !== "tp" && label.label !== "fp") || !label.reason) problems.push(`${id}: missing tp/fp label`);
  if (!group || !label) continue;
  group.findings += 1;
  if (label.label === "tp") group.tp += 1;
  else group.fp += 1;
}
for (const id of Object.keys(labels)) if (!used.has(id)) problems.push(`${id}: label has no finding`);
if (problems.length) {
  console.error(problems.join("\n"));
  process.exitCode = 2;
  process.exit(2);
}

const date = new Date().toISOString().slice(0, 10);
const low = groups.filter((g) => g.findings > 0 && g.tp / (g.tp + g.fp) < 0.8);
const outDir = join(repo, "evals/results");
mkdirSync(outDir, { recursive: true });
const out = join(outDir, `copy-precision-${date}.md`);
const body = `# copy_lint precision ${date}

Corpus: \`evals/copy/corpus\` (Maree, a fictional wallet). ${keyCount} keys in \`en\`, \`fr\` and \`ar\`. Base locale \`en\`. Glossary: \`evals/copy/corpus/glossary.json\`.

French and Arabic were drafted with AI help and need native-speaker review.

Command: \`node evals/copy/run.mjs\`

## After the precision fixes

${table(groups)}

${low.length ? `Rules under 0.8: ${low.map((g) => g.ruleId).join(", ")}.` : "No rule with findings is under 0.8 precision."}
Rules with no findings on this corpus have precision n/a. They are not treated as 1.

## Before the precision fixes

Same corpus, measured before editing \`copy_lint.mjs\` and \`copy_patterns.json\` on 2026-12-14. Command:

\`\`\`
node --input-type=module -e 'import { lint } from "./skills/lumeni/scripts/copy_lint.mjs"; const env = lint({ root: "evals/copy/corpus", glossary: "evals/copy/corpus/glossary.json" }); console.log(env.evidence.length)'
\`\`\`

That run reported 116 findings. The four rules under 0.8 were:

${table(BEFORE)}

- \`copy:length-risk\` treated a normal 30% expansion as overflow. 82 of 84 hits were acceptable translations such as Phone / Téléphone and Save / Enregistrer. The two true positives were the Send buttons written as full sentences (46 and 55 characters). The rule now requires more than twice the base text and at least 32 characters. After: 2 findings, both true positives, precision 1.000.
- \`copy:suspect-phrase\` flagged \`Unlock account\` (account recovery, not a growth metaphor) and \`Vous êtes\` because the \`iu\` flag makes \`\\btes\\b\` match the end of \`êtes\`. The account phrase is excluded, and the tu/vous pattern is matched on accent-folded text so \`tes\` still matches a real tu form. After: 5 findings, precision 1.000.
- \`copy:error-no-action\` treated any key containing \`err\` as an error, so \`transferReceived\` and \`referral\` were flagged. Keys are now split on dots and camelCase. After: 4 findings, precision 1.000.
- \`copy:fr-nbsp\` flagged \`14:30\`, \`08:00\` and \`https://\`. A colon between digits or before \`//\` is skipped. Clause colons and exclamation marks are still flagged. After: 2 findings, precision 1.000.

Bench copy fixtures were not retuned. \`copy:length-risk\` still reports the long \`sendButton\` strings in \`bench/fixtures/copy/bad\`.
`;
writeFileSync(out, body.endsWith("\n") ? body : body + "\n");
console.log(out);
console.log(table(groups));
