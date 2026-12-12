// Bench adapter for copy_lint. Owner: copy agent. Contract: docs/CONTRACTS.md §7.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export async function run(answers, { root }) {
  const mod = await import(pathToFileURL(join(root, "skills/lumeni/scripts/copy_lint.mjs")).href);
  const dir = join(root, answers.fixture);
  const glossary = join(dir, "glossary.json");
  const env = mod.lint({
    root: dir,
    locales: "auto",
    base: "en",
    glossary: existsSync(glossary) ? glossary : undefined,
  });
  return (env.evidence || []).map((e) => ({ ruleOrCheck: e.ruleId, locator: `${e.file}:${e.line}` }));
}
