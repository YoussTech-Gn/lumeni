// Stable IDs for Lumeni evidence. Shared by every script; do not fork.
import { createHash, randomBytes } from "node:crypto";

// "2026-12-12T03:25:08.364Z-6190fe": ISO time plus 6 random hex characters.
export function makeRunId(now = new Date()) {
  return `${now.toISOString()}-${randomBytes(3).toString("hex")}`;
}

// formatId("S", 3) -> "S-03". Prefixes: P dom_probe, S static_audit, C copy_lint, A merge_axe.
export function formatId(prefix, n) {
  return `${prefix}-${String(n).padStart(2, "0")}`;
}

// Normalise a URL (drop credentials, query, hash; lower-case) or a file path (forward slashes,
// no leading "./") so the same location hashes the same on Windows and Linux.
export function normalizeLocation(location) {
  const loc = String(location ?? "");
  try {
    const u = new URL(loc);
    if (/^[a-z]:$/i.test(u.protocol)) throw new Error("drive letter, not a URL");
    return `${u.protocol}//${u.host}${u.pathname}`.toLowerCase();
  } catch {
    return loc.replace(/\\/g, "/").replace(/^\.\//, "");
  }
}

// sha1 of kind|location|selectorOrLine|ruleId. lumeni_diff matches findings across runs with it,
// so keep the inputs stable: never include run IDs, timestamps or counters.
export function fingerprint({ kind, location, selector = "", ruleId = "" }) {
  return createHash("sha1").update([kind, normalizeLocation(location), String(selector), ruleId].join("|")).digest("hex");
}
