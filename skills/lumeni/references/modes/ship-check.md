# Ship-check mode

Load with [evidence and severity](../core/evidence-and-severity.md). Use on a diff or pull request before merge.

**Input:** the changed file list (`git diff --name-only <base>...HEAD`) or a PR. If neither is available, ask for one; do not review the whole repository instead.

1. Run `static_audit --root <repo> --changed <files…>` (see [tooling](../tooling.md)).
2. Run `copy_lint` on changed locale files, and on changed components for hard-coded strings and concatenation.
3. If a previous `lumeni-handoff.json` or evidence file exists, run `lumeni_diff --before <old> --after <new>`. Report *fixed* only for findings whose location was re-checked.
4. Optionally run `dom_probe` on preview URLs the owner supplies. Never submit forms or click destructive controls on a non-local host.
5. Turn entries into findings with [evidence and severity](../core/evidence-and-severity.md): `measured` entries are Observed implementation facts, `candidate` entries need your judgment.

**Output:** the [Ship-check](../core/report-template.md#ship-check) format: verdict *Block*, *Fix before merge* or *OK with notes*; only findings on changed lines unless a changed line causes a regression elsewhere (state that evidence); each finding with rule ID, `file:line`, Observed or Inferred, smallest fix and a check. Never assign Critical without evidence that a key task is blocked. A clean run means "no finding from these checks", not "safe to ship".
