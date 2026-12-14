# Lumeni 5 contracts

Maintainer document (not installed). Every script and every agent working on Lumeni 5 builds against these contracts. `tools/check_repo.mjs` enforces the rule-ID tables below. Change a contract only in its own commit, with a CHANGELOG line.

## 1. Envelope (schema 2.0)

Written by every script through [`lib/evidence.mjs`](../skills/lumeni/scripts/lib/evidence.mjs) (`createEnvelope`, `addEvidence`, `writeEnvelope`). Never hand-build the object.

```json
{ "schema_version": "2.0", "tool": "lumeni static_audit", "version": "5.0.0", "runId": "2026-12-12T03:25:08.364Z-6190fe",
  "generatedAt": "ISO time", "target": "root dir or URL", "limits": ["what was not checked"], "evidence": [] }
```

`schema_version`, `tool`, `version`, `generatedAt`, `target` and `limits` are shared with Provenia and Kinetia. Tools may add top-level keys (`root`, `stack`, `rtlCapable`, `locales`, `scope`) between `target` and `limits`. `scope` lists what the run re-read: `["."]` for the whole root, or the `--changed` files. `lumeni_diff` reports a finding as fixed only when its location is inside the `scope` of the newer run.

## 1a. Inputs the output tools accept (5.1)

`to_sarif` and `lumeni_diff` read every input through [`lib/normalize.mjs`](../skills/lumeni/scripts/lib/normalize.mjs) (`normalize(doc)` → `{ findings, limits, scope, source }`). Never read `evidence[]` directly in an output tool.

| Input | Recognised by | Becomes |
|---|---|---|
| Lumeni 2.0 envelope | `evidence[]` | `static`, `copy`, `state-check` and `axe` entries as they are. `dom-measurement` and `flow-capture` entries are raw measurements and are never findings themselves: their `candidates`, `measurements` and `axe` are expanded into one finding per element, viewport and state, with `ruleId` `probe:<check>` (status from §6) or `axe:<id>`. The fingerprint of an expanded finding includes the viewport name and state. |
| Kinetia `interrupt_probe` 1.0 report | `tool` starts with `kinetia` and `checks[]` | `FAIL` → `measured` finding `kinetia:<check id>` (`kind: "state-check"`, guardrail LUM-MOTION-01). `SKIPPED`, `NOT_APPLICABLE` and `NOT_TESTED` → a line in `limits`. `PASS` → nothing. Kinetia keeps its own schema; Lumeni adapts. |
| Lumeni 1.0 handoff manifest | `findings[]` | passed through. |

A new producer joins by adding a branch to `normalize`, a fixture in `scripts/tests/fixtures/` and a test, in one contract commit.

## 2. Evidence entry

| Field | Required | Notes |
|---|---|---|
| `id` | set by `addEvidence` | `P-01` probe, `S-01` static_audit, `C-01` copy_lint, `A-01` merge_axe |
| `kind` | yes | `static`, `copy`, `dom-measurement`, `state-check`, `flow-capture`, `axe` |
| `status` | yes | `measured` (deterministic fact) or `candidate` (needs the agent's judgment) |
| `ruleId` | yes | an ID from the tables below |
| `message` | yes | one sentence, English, no severity words |
| `guardrail` | when the rule has one | `LUM-…` ID from `build/guardrails.md` |
| `file`, `line`, `column` | static and copy | repo-relative POSIX path; 1-based line, 0-based column |
| `url`, `selector`, `viewport`, `state` | DOM | sanitized URL |
| `snippet` | optional | redacted and cut to 120 characters by `addEvidence` |
| `fingerprint` | set by `addEvidence` | sha1 of `kind|location|line:column or selector|ruleId` |

Scripts never output `severity`; `addEvidence` throws if they try.

## 3. Exit codes (all scripts, aligned with Provenia)

`0` ran (findings may exist) · `1` findings matched `--fail-on-findings measured|any` · `2` usage error · `3` optional dependency or capability missing (fall back a tier) · `4` internal error. Default for CI is `--fail-on-findings measured`; candidate rules never fail CI by default.

## 4. Rule modules

`skills/lumeni/scripts/rules/<namespace>.mjs` exports:

```js
export const RULES = [{ id: "rn:modal-no-request-close", status: "measured", guardrail: "LUM-A11Y-01", summary: "Modal without onRequestClose" }];
// Per-file rules. ast is the @babel/parser AST for JS/TS/JSX/TSX (null for CSS/HTML). Return findings without id/fingerprint.
export function checkFile({ file, source, ast, ctx }) { return [{ ruleId, line, column, status, message, snippet }]; }
// Optional project-level rules (file presence, cross-file).
export function checkProject(ctx) { return []; }
```

`ctx` = `{ root, stack, rtlCapable, locales, i18nLibs, files, changed }` from [`lib/detect.mjs`](../skills/lumeni/scripts/lib/detect.mjs). With `--changed`, report only on changed files, except project rules whose evidence is a changed file.

`RULES` must list exactly the IDs of its namespace in the table below, with the same status; `check_repo` fails otherwise.

## 5. Planned rule IDs

| Rule ID | Module | Status | Guardrail |
|---|---|---|---|
| `style:type-literals` | style | candidate | LUM-TYPE-01 |
| `style:spacing-literals` | style | candidate | LUM-SPACE-01 |
| `style:hardcoded-color` | style | candidate | LUM-COLOR-01 |
| `web:icon-only-name` | web | measured | LUM-A11Y-01 |
| `web:placeholder-as-label` | web | measured | LUM-FORM-01 |
| `web:viewport-zoom-blocked` | web | measured | LUM-A11Y-02 |
| `web:physical-css` | web | measured | LUM-DIR-01 |
| `web:tailwind-physical` | web | measured | LUM-DIR-01 |
| `web:arabic-letterspacing` | web | candidate | LUM-TYPE-02 |
| `web:reduced-motion` | web | candidate | LUM-MOTION-01 |
| `nextjs:segment-states` | nextjs | measured | LUM-STATE-01 |
| `nextjs:not-found-dynamic` | nextjs | measured | LUM-STATE-01 |
| `nextjs:client-page` | nextjs | candidate | LUM-PERF-01 |
| `nextjs:raw-img` | nextjs | candidate | LUM-PERF-01 |
| `nextjs:image-dimensions` | nextjs | measured | LUM-PERF-01 |
| `nextjs:font-loader` | nextjs | measured | LUM-PERF-01 |
| `nextjs:html-lang-dir` | nextjs | measured | LUM-DIR-01 |
| `nextjs:form-pending` | nextjs | candidate | LUM-FORM-01 |
| `rn:icon-only-label` | rn | measured | LUM-A11Y-01 |
| `rn:touchable-opacity` | rn | candidate | LUM-A11Y-01 |
| `rn:touch-target-hitslop` | rn | candidate | LUM-TOUCH-01 |
| `rn:physical-style` | rn | measured | LUM-DIR-01 |
| `rn:directional-icon` | rn | candidate | LUM-DIR-01 |
| `rn:scrollview-map` | rn | candidate | LUM-PERF-01 |
| `rn:keyboard-avoiding-behavior` | rn | measured | LUM-FORM-01 |
| `rn:textinput-no-keyboard-handling` | rn | candidate | LUM-FORM-01 |
| `rn:hardcoded-safe-area` | rn | candidate | LUM-STATE-01 |
| `rn:font-scaling-disabled` | rn | measured | LUM-A11Y-02 |
| `rn:modal-no-request-close` | rn | measured | LUM-A11Y-01 |
| `rn:hardcoded-color` | rn | candidate | LUM-COLOR-01 |
| `rn:alert-success` | rn | candidate | LUM-STATE-01 |
| `rn:hardcoded-string` | rn | measured | LUM-COPY-01 |
| `rn:force-rtl-no-reload` | rn | candidate | LUM-DIR-01 |
| `rn:state-branches` | rn | candidate | LUM-STATE-01 |
| `copy:missing-key` | copy | measured | LUM-COPY-01 |
| `copy:untranslated` | copy | candidate | LUM-COPY-01 |
| `copy:placeholder-mismatch` | copy | measured | LUM-COPY-01 |
| `copy:plural-categories` | copy | measured | LUM-COPY-01 |
| `copy:concatenation` | copy | candidate | LUM-COPY-01 |
| `copy:ar-latin-punct` | copy | measured | LUM-COPY-01 |
| `copy:ar-mixed-digits` | copy | measured | LUM-COPY-01 |
| `copy:fr-nbsp` | copy | measured | LUM-COPY-01 |
| `copy:fr-register` | copy | candidate | LUM-COPY-01 |
| `copy:suspect-phrase` | copy | candidate | LUM-COPY-01 |
| `copy:error-no-action` | copy | candidate | LUM-COPY-01 |
| `copy:exclaim-error` | copy | candidate | LUM-COPY-01 |
| `copy:length-risk` | copy | candidate | LUM-COPY-01 |

`copy:` IDs are exported as `RULES` from `skills/lumeni/scripts/copy_lint.mjs`. `rn:state-branches` (a screen that fetches data with no loading, empty or error branch) is a Lumeni addition to the spec's RN table; `style:` rules apply to every stack.

## 5b. Reserved for 5.1 (not implemented yet)

These IDs are reserved so agents do not collide. `check_repo` does not read this table. When a rule ships, move its row into §5 (same ID, same status) in the commit that exports it from `RULES`, with its bench fixtures and answers.

| Reserved ID | Module | Planned status | Guardrail | Owner |
|---|---|---|---|---|
| `web:div-onclick` | web | measured (planned) | LUM-A11Y-01 | Codex |
| `web:paste-blocked` | web | measured (planned) | LUM-FORM-01 | Codex |

Considered for 5.1 and not taken: `web:touch-action` (mobile browsers dropped the tap delay on pages with `width=device-width`: [Chrome blog](https://developer.chrome.com/blog/300ms-tap-delay-gone-away)), `web:overscroll-contain` (a scroll-chaining nicety with many false positives; it goes into the stack reference as a manual check), a static `aria-live` rule (replaced by the probe check `error-not-announced`), `thumb-zone-primary` (no standard or primary source for a pass/fail line yet; Gemini researches it before any check is written).

## 6. Probe checks

`skills/lumeni/scripts/dom_probe.mjs` exports `CHECKS`, the list of names usable as `probe:<check>`:

| Check | Status | Since |
|---|---|---|
| `targets` | candidate | 4.1 |
| `contrast` | measured | 4.1 |
| `placeholder-contrast` | measured | 4.1 |
| `manual-contrast` | candidate | 4.2 |
| `physical-css` | measured | 4.1 |
| `physical-offset` | candidate | 4.2 |
| `overflow` | measured | 4.1 |
| `axe` | measured | 4.1 |
| `no-visible-focus` | candidate | 5.0 |
| `focus-trap` | candidate | 5.0 |
| `escape-does-not-close` | measured | 5.0 |
| `focus-not-restored` | measured | 5.0 |
| `empty-submit` | measured | 5.0 |
| `hover-contrast` | measured | 5.0 |

Reserved for 5.1 (move into the table above in the commit that adds the name to `CHECKS`):

| Reserved check | Planned status | Guardrail | Owner |
|---|---|---|---|
| `error-not-announced` | candidate (planned) | LUM-FORM-01 | Codex |
| `primary-cta-count` | candidate (planned, stretch) | LUM-HIER-01 | Codex |

## 7. Bench

`bench/answers/<fixture>.json`: `{ fixture, tool, probeArgs?, expected: [{ ruleOrCheck, locator, note?, since? }], mustNotReport: [...] }`. `locator` is a substring of the reported selector or `file:line`; `*` matches any. Entries with `since` are pending until the tool ships them. A tool joins the bench with its own file `bench/adapters/<tool>.mjs` exporting `async run(answers, { root })` that returns `[{ ruleOrCheck, locator }]` (see [the probe adapter](../bench/adapters/dom_probe.mjs)). DOM v2 state checks are evidence entries with `kind: "state-check"`, `ruleId` = the check name and `selector`.

## 8. Ownership in 5.0 (who edits what)

| Path | Owner |
|---|---|
| `SKILL.md`, `lib/*`, `tools/check_repo.mjs`, `docs/CONTRACTS.md`, `build/guardrails.md`, `modes/*`, `core/*`, CI, `bench/run_bench.mjs` core | Lead (Claude). Agents propose changes in their PR description instead of editing. |
| `static_audit.mjs`, `rules/*.mjs`, `bench/fixtures/{nextjs,expo}`, their answers, `bench/adapters/static_audit.mjs`, `package.json` (optional `@babel/parser`) | Codex (static) |
| `dom_probe.mjs`, `to_sarif.mjs`, `lumeni_diff.mjs`, `merge_axe.mjs`, `bench/fixtures/web`, web answers, `bench/adapters/dom_probe.mjs` | Codex (probe and outputs) |
| `copy_lint.mjs`, `copy_patterns.json`, `bench/fixtures/copy`, copy answers, `bench/adapters/copy_lint.mjs` | Cursor |
| `references/build/{states,anti-slop-*}.md`, `references/stacks/*` | Gemini (stacks and build) |
| `references/language/*`, `references/contexts/low-end-android-and-network.md`, new `core/sources.md` rows | Gemini (language and context) |

Nobody but the lead edits `CHANGELOG.md`, `references/tooling.md`, `README.md`, `AGENTS.md` or CI workflows: put the text you want there in your PR description.

## 8a. Ownership in 5.1

Same as §8, plus: `lib/normalize.mjs`, `to_sarif.mjs` and `lumeni_diff.mjs` are now the lead's (correctness of probe, diff and SARIF output). Codex keeps `dom_probe.mjs`, `static_audit.mjs` and `rules/*.mjs`. Cursor owns new tests and bench fixtures for copy and for output tools (`bench/fixtures/copy`, `scripts/tests/*` it creates, `tools/validate_sarif.mjs`). Gemini owns the reference files listed in §8 and new `core/sources.md` rows (next free IDs: P41, I09, C08, M15).

## 8b. Ownership across skills (Lumeni, Provenia, Kinetia)

When an agent runs more than one of these skills on the same product, each finding has one owner, so a problem is reported once:

| Area | Owner | The other skills |
|---|---|---|
| Accessibility (names, roles, focus, keyboard, forms, paste, zoom, targets), RTL and BiDi, UI states, copy and localisation, low-end and weak-network behaviour | **Lumeni** | Provenia reports these only when Lumeni is not run; when both run, use Provenia's visual-only profile once it ships (Provenia 4.1) or drop its `a11y-*` findings. |
| Visual identity, palette and colour harmony, type pairing, spacing rhythm, optical geometry, reference-led redesign | **Provenia** | Lumeni does not judge taste; its `style:*` rules only flag literals that bypass tokens. |
| Motion: spring physics, interruption, reduced-motion behaviour of transitions, gesture hand-off | **Kinetia** | Lumeni keeps LUM-MOTION-01 as a floor (reduced motion exists) and reads Kinetia's report through §1a. |

Contrast is measured by both Lumeni and Provenia; when both run, report Lumeni's measurement and cite Provenia's only if they disagree.

## 9. Windows

Agents may run on Windows. Use `node:path` and `fileURLToPath`, never string-split paths on `/`. Output paths are POSIX (`lib/detect.mjs walk` does this). All text files are LF (`.gitattributes`). Test globs are quoted: `node --test "skills/lumeni/scripts/tests/*.test.mjs"`.
