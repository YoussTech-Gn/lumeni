# Contributing to Lumeni

You can help by reporting a confusing result, improving a guide, adding a useful example, or fixing a check. Start with a small change that a reviewer can understand and verify.

## Report a problem

Open an issue with:

- What you asked Lumeni to do.
- What you expected and what happened instead.
- The relevant command, output, or a small example that reproduces it.
- Your Node.js version and operating system, if a script is involved.

For a false positive, show why the reported code is valid. For a missed finding, show the smallest example the check should catch. Remove credentials, private URLs and customer data before sharing.

## Set up the project

Use **Node.js 22 or newer**.

```sh
git clone https://github.com/YoussTech-Gn/lumeni-ux.git
cd lumeni-ux
git switch -c your-change
```

Install script dependencies to run the complete static test suite:

```sh
cd skills/lumeni/scripts
npm ci
cd ../../..
```

Browser checks also need Chromium. Install it only if you will run those checks:

```sh
cd skills/lumeni/scripts
npx playwright install chromium
cd ../../..
```

## Find the right files

| What you are changing | Where to look |
|---|---|
| How the agent chooses a mode, stack or language | `skills/lumeni/SKILL.md` |
| Review guidance, copy guidance or product context | `skills/lumeni/references/` |
| Scripts and their tests | `skills/lumeni/scripts/` |
| Benchmark examples and expected results | `bench/fixtures/` and `bench/answers/` |
| Examples for readers | `examples/` |
| Shared output formats and rule IDs | `docs/CONTRACTS.md` |

Only `skills/lumeni/` gets installed as the skill. Keep benchmark answers, descriptions of intentionally introduced problems, and contributor notes outside that folder.

Read [the contracts](docs/CONTRACTS.md) before changing a script or rule. The [architecture guide](docs/ARCHITECTURE.md) explains how the pieces fit together.

## Make the change easy to trust

### For guidance and documentation

Write for someone trying to complete a task. Use plain language, concrete examples and short explanations of why a rule matters.

External claims in `skills/lumeni/references/` need a source ID from [the source registry](skills/lumeni/references/core/sources.md). Add the claim and source together. Record honestly whether you read the source in full, partly, as an excerpt, or through a summary.

Label your own recommendations as judgment or hypotheses when appropriate. Verify regional claims before presenting them as facts. Arabic and French copy changes benefit from native-speaker review.

For a new playbook or context pack, follow the existing structure: lens weights, sourced practice, common failures, benchmarks and gaps.

### For scripts and rules

- Use Node.js ESM (`.mjs`) and portable file paths.
- Keep rule IDs and output fields consistent with `docs/CONTRACTS.md`.
- Use the shared evidence library. Scripts report facts and candidates; the reviewing agent assigns severity.
- Add tests for a case that should be reported and one that should pass.
- Add benchmark examples and clean counterparts when changing detection behavior.
- Check expected results against the rule's intended behavior. Investigate discrepancies rather than copying scanner output into an answer file without review.

Do not invent measurements or test results. State what you ran and what you could not run.

## Check your work

From the repository root, run:

```sh
node tools/check_repo.mjs
node --test "skills/lumeni/scripts/tests/*.test.mjs" "bench/*.test.mjs"
```

Keep the test globs quoted. Parser-dependent tests may skip when the optional Babel parser is absent; install dependencies before relying on a full test result.

Run the benchmark for the tool you changed:

```sh
node bench/run_bench.mjs --tool static --deterministic
node bench/run_bench.mjs --tool copy --deterministic
node bench/run_bench.mjs --tool probe --deterministic
```

For the complete benchmark, including browser checks:

```sh
node bench/run_bench.mjs --deterministic
```

The repository check enforces these writing limits:

- `SKILL.md`: up to 1,800 body words and 80 description words.
- Reference files: up to 1,500 words each, with the source-registry exception defined by the checker.

Keep the skill entry point short and link to detail. Explain any proposed budget increase in the changelog.

## Open a pull request

Explain the problem, what now happens, and how you verified it. Include relevant test and benchmark results. List checks you did not run and explain why.

Changes to the router, guardrails or evidence rules also require updated `evals/cases.md`, a version bump, a changelog entry, and evaluation results under `evals/results/`. If the work belongs to a coordinated release, follow the maintainer's file ownership and release plan.

CI runs repository checks, unit tests, the deterministic benchmark and an external link check. A passing fixture benchmark confirms those examples behave as expected; it does not prove the checks work on every app.
