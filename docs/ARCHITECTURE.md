# Lumeni architecture

Maintainer document (not installed). It explains how the pieces fit; the exact formats are in [CONTRACTS.md](CONTRACTS.md).

## The idea in one paragraph

Lumeni is a skill: a folder of Markdown an AI agent reads, plus small Node scripts that measure what the agent cannot judge by eye. The agent does the thinking (what matters to this user, how bad it is). The scripts do the counting (is this contrast below 4.5, is this key missing in French). Scripts never decide severity. That split is the whole design.

## What gets installed

Only `skills/lumeni/`. Everything else in the repo (`bench/`, `docs/`, `evals/`, `examples/`, `tools/`) is for maintainers, and `tools/check_repo.mjs` fails the build if the payload links outside its folder.

```
skills/lumeni/
  SKILL.md            router: mode, stack, language, capability tier, load budget
  references/
    modes/            audit, build, ship-check procedures
    core/             evidence and severity, report template, questions, sources
    build/            guardrails (LUM- rules), states, anti-slop for web and native
    stacks/           nextjs, react-native-expo, web-generic, native-other
    language/         natural copy, RTL and BiDi, Arabic, French, English
    contexts/         West Africa, low-end Android and weak networks
    playbooks/        product types (fintech, e-commerce, health, ...)
  scripts/            static_audit, copy_lint, dom_probe, to_sarif, lumeni_diff, merge_axe
    lib/              evidence envelope, fingerprints, flags, project detection
    rules/            one module per namespace: style, web, nextjs, rn
```

## How a request flows

1. **Router.** `SKILL.md` picks a mode (Build, Ship-check, Audit), a stack and the languages, then a capability tier: 0 evidence only, 1 static code, 2 live runtime. It loads at most four reference files.
2. **Tools by tier.** Tier 1 runs `static_audit` and `copy_lint` on the repo. Tier 2 adds `dom_probe` on a URL. Each writes the same envelope.
3. **Evidence.** Each entry is `measured` (a deterministic fact) or `candidate` (a lead that needs judgment), with a rule ID, a location and a fingerprint that stays the same across runs.
4. **Judgment.** The agent turns evidence into findings using `core/evidence-and-severity.md`, reports what it could not check, and proposes the smallest fix with a check.
5. **Loop.** After the fix, `lumeni_diff` compares old and new evidence. A finding is *fixed* only if its location or state was re-checked; otherwise it is *not rechecked*. `to_sarif` sends the same evidence to GitHub code scanning.

## Why these decisions

- **One envelope for every tool.** Provenia and Kinetia read the same keys, so a design agent can take Lumeni findings without translation. Scripts cannot output `severity`; `addEvidence` throws.
- **Rule IDs are a contract.** The 47 IDs live in one table. `check_repo` fails if a module's `RULES`, the table and the guardrails' `Check:` lines disagree, so a rule cannot drift or vanish silently.
- **Candidates never fail CI by default.** A candidate is a question for a human. Failing builds on questions teaches teams to ignore the tool.
- **Parsing is optional.** `static_audit` needs `@babel/parser`; without it the script exits 3 and the agent falls back to Tier 0 and says so. Nothing else needs a dependency except the browser probe.
- **The probe is careful on live sites.** State checks and form submits run only on local URLs unless the owner opts in, and it skips controls named delete, pay, buy or send.
- **The bench keeps us honest.** Every rule has a bad fixture and a clean twin. The bench checks recall and false positives against answers written from the rule's intent, then the results are committed per release. Fixtures are constructed, so the numbers show the rules work as designed, not how accurate they are on real apps.

## Adding a rule

1. Add the ID to `docs/CONTRACTS.md` §5 (or a probe check to §6) with its status and guardrail.
2. Implement it in the namespace module; export it in `RULES`.
3. Add a bad fixture and a clean twin under `bench/fixtures/`, and an `expected` entry in `bench/answers/`.
4. Run `node tools/check_repo.mjs` and `node --test "skills/lumeni/scripts/tests/*.test.mjs" "bench/*.test.mjs"`.
5. Add a CHANGELOG line. A new rule is a minor bump.

## Known limits

Static analysis cannot prove runtime behaviour. Fixtures are synthetic. Arabic and French copy rules and examples were drafted by AI and need review by a native speaker before being treated as house style. Screen-reader and real-device testing stay manual.
