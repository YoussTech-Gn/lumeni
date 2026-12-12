# Contributing

1. Run `node tools/check_repo.mjs` and `node --test "skills/lumeni/scripts/tests/*.test.mjs" "bench/*.test.mjs"` before opening a pull request. CI runs both, the deterministic bench (`node bench/run_bench.mjs --deterministic`) and an external link check. Build against [docs/CONTRACTS.md](docs/CONTRACTS.md).
2. Every external claim in `skills/lumeni/references/` carries a source ID defined in `skills/lumeni/references/core/sources.md` with an honest status (`read`, `partly`, `excerpt only`, `summary`). Add the source and the claim together; uncited sources do not belong in the registry.
3. A new playbook or context pack follows the existing structure: lens weights, sourced practice, common failures, benchmarks, gaps. Do not ship unresearched regional or domain guidance as fact; label it a hypothesis or list it under Gaps.
4. Changing rules in `skills/lumeni/` (router, guardrails, evidence rules): update `evals/cases.md`, bump the version, add a `CHANGELOG.md` entry, and record eval results in `evals/results/`.
5. Keep `SKILL.md` a router (body ≤ 1,800 words, description ≤ 80 words). Detail goes in `references/` (each file ≤ 1,500 words). `tools/check_repo.mjs` enforces these budgets; raising one needs a CHANGELOG justification. Nothing under `skills/lumeni/` may describe bench answers or seeded defects.
