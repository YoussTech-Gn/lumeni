# Changelog

Versions follow [Semantic Versioning](https://semver.org/): a change to the audit rules or required outputs is a major or minor bump; wording and reference fixes are patches. Tag each release.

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
