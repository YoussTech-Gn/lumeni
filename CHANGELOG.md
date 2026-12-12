# Changelog

Versions follow [Semantic Versioning](https://semver.org/): a change to the audit rules or required outputs is a major or minor bump; wording and reference fixes are patches. Tag each release.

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
