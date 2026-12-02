# Contributing

1. Run `node scripts/check_repo.mjs` and `node --test scripts/dom_probe.test.mjs` before opening a pull request. CI runs both plus an external link check.
2. Every external claim in `references/` carries a source ID defined in `references/sources.md` with an honest status (`read`, `partly`, `excerpt only`, `summary`). Add the source and the claim together; uncited sources do not belong in the registry.
3. A new playbook or context pack follows the existing structure: lens weights, sourced practice, common failures, benchmarks, gaps. Do not ship unresearched regional or domain guidance as fact; label it a hypothesis or list it under Gaps.
4. Changing audit rules in `SKILL.md`: update `evals/cases.md`, bump the version, add a `CHANGELOG.md` entry, and record eval results in `evals/results/`.
5. Keep `SKILL.md` as conditional rules, not long prose. Detail goes in `references/`.
