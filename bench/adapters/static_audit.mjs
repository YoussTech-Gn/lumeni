import { join } from "node:path";
import { pathToFileURL } from "node:url";

export async function run(answers, { root }) {
  const mod = await import(pathToFileURL(join(root, "skills/lumeni/scripts/static_audit.mjs")).href);
  const env = await mod.audit({ root: join(root, answers.fixture) });
  return env.evidence.map((e) => ({ ruleOrCheck: e.ruleId, locator: `${e.file}:${e.line}` }));
}
