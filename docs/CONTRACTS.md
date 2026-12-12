# Lumeni 5 contracts

Maintainer document (not installed). Every script and every agent working on Lumeni 5 builds against these contracts. `tools/check_repo.mjs` enforces the rule-ID tables below. Change a contract only in its own commit, with a CHANGELOG line.

## 1. Envelope (schema 2.0)

Written by every script through [`lib/evidence.mjs`](../skills/lumeni/scripts/lib/evidence.mjs) (`createEnvelope`, `addEvidence`, `writeEnvelope`). Never hand-build the object.

```json
{ "schema_version": "2.0", "tool": "lumeni static_audit", "version": "5.0.0", "runId": "2026-12-12T03:25:08.364Z-6190fe",
  "generatedAt": "ISO time", "target": "root dir or URL", "limits": ["what was not checked"], "evidence": [] }
```

`schema_version`, `tool`, `version`, `generatedAt`, `target` and `limits` are shared with Provenia and Kinetia. Tools may add top-level keys (`root`, `stack`, `rtlCapable`, `locales`, `scope`) between `target` and `limits`. `scope` lists what the run re-read: `["."]` for the whole root, or the `--changed` files. `lumeni_diff` reports a finding as fixed only when its location is inside the `scope` of the newer run.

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

## 9. Windows

Agents may run on Windows. Use `node:path` and `fileURLToPath`, never string-split paths on `/`. Output paths are POSIX (`lib/detect.mjs walk` does this). All text files are LF (`.gitattributes`). Test globs are quoted: `node --test "skills/lumeni/scripts/tests/*.test.mjs"`.
