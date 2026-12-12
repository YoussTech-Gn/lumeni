// Minimal, dependency-free flag parser shared by Lumeni scripts.
// spec: { "--root": { key: "root", type: "string" }, "--changed": { key: "changed", type: "list" },
//         "--rtl-capable": { key: "rtlCapable", type: "string", choices: ["auto", "true", "false"], default: "auto" },
//         "--no-axe": { key: "axe", type: "false" }, "--in": { key: "inputs", type: "repeat" } }
// list: takes values until the next "--flag". repeat: one value per occurrence, collected in an array.
// bool: sets true. false: sets false. Unknown flags and missing values throw a UsageError (exit 2).
import { UsageError } from "./evidence.mjs";

export function parseFlags(argv, spec) {
  const out = {};
  for (const def of Object.values(spec)) {
    if ("default" in def) out[def.key] = structuredClone(def.default);
    else if (def.type === "list" || def.type === "repeat") out[def.key] = [];
  }
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const def = spec[flag];
    if (!def) throw new UsageError(`Unknown argument: ${flag}`);
    if (def.type === "bool") { out[def.key] = true; continue; }
    if (def.type === "false") { out[def.key] = false; continue; }
    if (def.type === "list") {
      const vals = [];
      while (i + 1 < argv.length && !argv[i + 1].startsWith("--")) vals.push(argv[++i]);
      if (!vals.length) throw new UsageError(`${flag} needs at least one value`);
      out[def.key] = vals;
      continue;
    }
    const v = argv[++i];
    if (v === undefined || v.startsWith("--")) throw new UsageError(`${flag} needs a value`);
    if (def.choices && !def.choices.includes(v)) throw new UsageError(`${flag} must be one of ${def.choices.join(", ")}`);
    if (def.type === "repeat") out[def.key].push(v);
    else out[def.key] = def.parse ? def.parse(v) : v;
  }
  for (const [flag, def] of Object.entries(spec)) if (def.required && (out[def.key] == null || (Array.isArray(out[def.key]) && !out[def.key].length))) throw new UsageError(`${flag} is required`);
  return out;
}
