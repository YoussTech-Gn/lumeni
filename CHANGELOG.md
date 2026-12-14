# Changelog

Versions follow [Semantic Versioning](https://semver.org/): a change to the audit rules or required outputs is a major or minor bump; wording and reference fixes are patches. Tag each release.

## Unreleased (5.1.0)

### Fixed
- `to_sarif` and `lumeni_diff` now read probe results: the targets, contrast, placeholder contrast, manual contrast, overflow, physical CSS and axe results inside each viewport measurement become one finding per element, viewport and state (`lib/normalize.mjs`). Before, SARIF carried one "Measurements at …" note per viewport and the diff ignored these checks.
- `to_sarif`: columns are 1-based as SARIF requires (Lumeni columns are 0-based); file paths are percent-encoded, so Next.js segments such as `[lang]` give a valid SARIF file; the tool version comes from `SKILL.md` instead of a fixed `5.0.0`; rules carry their summary, default level, status and guardrail. Checked against the official SARIF 2.1.0 schema.
- `lumeni_diff`: a probe finding counts as re-checked only when the newer run loaded the same URL at the same viewport.
- The repository was renamed to `YoussTech-Gn/lumeni-ux`: install command, links and the CI example updated. The skill is still named `lumeni`.

### Added
- `to_sarif` and `lumeni_diff` accept Kinetia `interrupt_probe` 1.0 reports directly (FAIL → `kinetia:<check>`).
- `docs/CONTRACTS.md`: accepted inputs (§1a), reserved 5.1 rule and probe IDs (§5b, §6), 5.1 ownership (§8a) and which skill owns which finding when Lumeni, Provenia and Kinetia run together (§8b).


Lumeni becomes a skill with three modes and a measuring toolkit. Phases 1 to 4 of the 5.0 plan. Everything in 5.0.0-alpha.1 stays, plus:

### Added
- `static_audit.mjs`: 34 rules for web, Next.js and React Native/Expo (needs the optional `@babel/parser`), with `--changed` for pull requests.
- `copy_lint.mjs`: 13 rules for Arabic, French and English locale files (placeholders, plural categories, Arabic punctuation and digits, French spacing, suspect phrases, error wording, length risk).
- `dom_probe` v2: interaction checks (visible focus, dialog focus trap, Escape, focus return, empty submit, hover contrast), `--states`, `--flow`, `--screenshots`, local-host gating for submits and state checks, and a skip list for controls named delete, pay, buy or send.
- `to_sarif.mjs`, `lumeni_diff.mjs` (fixed, stillFailing, new, notRechecked; "fixed" needs a re-check), `merge_axe.mjs`.
- References: stacks (Next.js, React Native/Expo, web generic, native other), build states and anti-slop lists, language pack (natural copy, RTL and BiDi, Arabic, French, English), low-end Android and weak-network context. 29 new sources.
- Bench: bad and clean-twin fixtures for web, Next.js, Expo and copy; adapters per tool; results committed in `bench/results/`.
- `docs/ARCHITECTURE.md`, a Ship-check example, and a GitHub Actions example that uploads SARIF.

### Changed
- Envelopes from `static_audit` and `copy_lint` carry `scope` (`["."]` for a full run, the changed files with `--changed`) so `lumeni_diff` can tell what was re-checked.
- `references/tooling.md` documents every script and its flags.

### Notes
- Arabic and French copy rules, examples and the currency display defaults were drafted with AI help and are marked for native-speaker review.
- Paid LLM evaluations and native FR/AR READMEs move to 5.1.

## 5.0.0-alpha.1

Phase 2 of the 5.0 plan: new layout, router and contracts. Audit rules unchanged (moved, not rewritten).

### Changed (breaking)
- The installable skill is now `skills/lumeni/` only. `SKILL.md` is a router (mode, stack, language and market, tier, four-file load budget) and gained Build and Ship-check modes next to Audit.
- References regrouped: `core/` (evidence and severity, report template, question bank, heuristics, accessibility, sources), `modes/`, `build/`, `stacks/`, `language/` (`rtl-and-localization.md` is now `language/rtl-bidi.md`), `contexts/`, `playbooks/`.
- Scripts moved to `skills/lumeni/scripts/`; tests to `scripts/tests/`; `check_repo` to `tools/`.
- Exit codes aligned with Provenia: `3` missing dependency (was `2`), `2` usage error, `4` internal error.
- Handoff JSON 2.0 adds `mode` values Build and Ship-check, `stack`, `locales`, `runIds`, and per finding `ruleId`, `guardrail`, `fingerprint`, `status`. 1.0 stays valid.

### Added
- `core/evidence-and-severity.md` and `modes/audit.md`, extracted verbatim from the 4.2 `SKILL.md` §1 and §3–§6. Added two lines that follow from existing rules: script `measured`/`candidate` entries map to Observed facts and leads, and Critical needs evidence that a key task is blocked.
- `modes/build.md`, `modes/ship-check.md`, `build/guardrails.md` (15 rules with stable `LUM-` IDs and `Check:` lines), Build Report and Ship-check formats.
- Shared script library: `lib/evidence.mjs` (envelope 2.0, evidence entries, exit codes, redaction), `lib/fingerprint.mjs`, `lib/args.mjs`, `lib/detect.mjs` (stack, locales, RTL).
- `docs/CONTRACTS.md`: envelope, evidence entry, exit codes, rule-module interface, the planned rule-ID and probe-check tables, bench adapters, file ownership.
- `tools/check_repo.mjs`: payload isolation, word budgets (router ≤ 1,800, description ≤ 80, each reference ≤ 1,500), router structure, guardrail `Check:` lines resolved against the rule-ID tables and the modules' `RULES`/`CHECKS` exports.
- Eval cases R1–R6 for routing.
- Placeholder files for the Phase 3 references so every router link resolves.

## 4.2.0

Phase 1 of the 5.0 plan: fixes and repo hygiene. No audit rule changed.

### Fixed
- `dom_probe`: text on a background image, gradient or translucent ancestor, and translucent text, now go to `manualContrast` with a reason instead of getting a ratio against an assumed white. Contrast against the bare browser canvas is labelled `canvas-default-white` (white only in a light colour scheme). (B1)
- `dom_probe`: physical CSS is collected only on RTL pages or with `--rtl-capable`; `left`/`right` offsets are reported separately as `physicalOffsets`, symmetric `left`/`right` are skipped, and the match no longer catches `scroll-margin-left` and similar. (B4)
- `dom_probe`: caps are reported in `limits` (first 400 text elements, 20 physical rules, unreadable cross-origin stylesheets). (B5)
- `dom_probe`: `--wait networkidle|load|domcontentloaded|selector:<css>` (default `networkidle`, 15 s, falls back to `load` with a `limits` note). (B6)
- `dom_probe`: IDs are `P-01` style with `--id-prefix`; top-level `runId`; every entry has a stable `fingerprint`. (B7)
- `dom_probe`: undersized targets are split into `targetsUnder24` (no spacing) and `targetsUnder24Spaced` (passes the WCAG 2.5.8 spacing test; still a touch-size candidate). The unstyled booking fixture no longer reports false target failures.
- `check_repo`: root resolved with `fileURLToPath` (paths with spaces or accents), and new checks for orphan table rows and numbered H2 headings. (B3, B10, B11)
- `evals/cases.md`: broken table (blank line inside it). (B3)
- `contexts/west-africa-senegal.md` and `audience-and-context.md`: section numbering.
- Unit test command: `node --test scripts/` fails on Node 22; CI uses a glob.

### Changed
- Fixtures moved to `bench/fixtures/web/`; expected results moved to machine-readable `bench/answers/*.json`; the inline answer comment was removed from `saas-modal-trap.html`. (B2)
- New fixtures: `gradient-hero.html`, `ltr-physical.html`, `late-content.html`.
- `bench/run_bench.mjs` runs the probe on every fixture and compares with the answers; `.github/workflows/bench.yml` runs it with a real Chromium on every PR. (B8)
- `references/tooling.md`: Kinetia motion probe row (from PR #1) and the new probe options and fields. (B12)

## 4.1.0

### Added
- Capability tiers in `SKILL.md` (0 evidence only, 1 static code, 2 live runtime) with fallback rules and a native-mobile note.
- `scripts/dom_probe.mjs`: optional Tier 2 measurement (three viewports, axe, target boxes, computed contrast, `lang`/`dir`, overflow, physical CSS) emitting `evidence.json` with E-IDs and explicit limits. Unit tests run without a browser.
- `scripts/check_repo.mjs`: link, anchor, source-ID and version checks for maintainers and CI.
- `references/tooling.md`, `references/contexts/west-africa-senegal.md`, `references/playbooks/ai-agent-interfaces.md`.
- Optional `lumeni-handoff.json` schema in the report template.
- Fixtures with seeded defects (`mobile-wallet-rtl.html`, `saas-modal-trap.html`), new eval cases, a Promptfoo smoke config, GitHub Actions for tests and link checking.
- `LICENSE` (MIT), `CONTRIBUTING.md`, `.gitattributes`, `.gitignore`.

### Changed
- `SKILL.md` rewritten as conditional rules; the source registry is no longer loaded by default.
- Quick report format shortened.
- Senegal and West Africa content moved from the generic audience and localization modules into an optional context pack.
- `AGENT.md` renamed to `AGENTS.md`.
- Line endings normalized to LF.

### Removed
- Maintainer research notes and five uncited sources moved from `references/sources.md` to `docs/RESEARCH_LOG.md`.

## 4.0.0
Initial public release (history before 2026-12-01 was not preserved).
