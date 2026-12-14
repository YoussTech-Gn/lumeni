# tooling.md: optional measurement tools

Load only for Tier 1 or Tier 2 work. Tier 0 needs none of this. Rule: detect what the project already has (`package.json`, installed binaries, connected MCP servers) and install or run a tool **only when the scoped audit needs it and the owner allows it**. Report which tool ran, its version if known, and what it cannot show. A tool result is a measurement of the DOM or code, never a screen-reader test and never a conformance claim.

## Tier 1: static code
Bundled Node scripts in `<skill>/scripts/`. All write the shared evidence envelope (`measured` facts and `candidate` leads, never severity) and use exit codes 0 ok, 1 findings (only with `--fail-on-findings measured|any`), 2 usage, 3 missing dependency, 4 internal. `<skill>` is the installed `skills/lumeni/` folder.

| Need | Tool | Use |
|---|---|---|
| Code checks for web, Next.js, React Native/Expo (36 rules) | `static_audit.mjs` | `node <skill>/scripts/static_audit.mjs --root <repo> [--stack auto\|nextjs\|expo\|rn\|web] [--changed a.jsx b.css] [--rtl-capable auto\|true\|false] [--out evidence.json] [--fail-on-findings measured]`. Needs `@babel/parser` (`cd <skill>/scripts && npm install`); exit 3 if missing. Reads JS/TS/JSX/TSX/CSS/HTML only; it names unparsed files in `limits`. |
| Copy in locale files (Arabic, French, English) | `copy_lint.mjs` | `node <skill>/scripts/copy_lint.mjs --root <repo> [--locales ar,fr,en] [--base en] [--out copy.json] [--fail-on-findings measured]`. No dependencies. Missing keys, placeholder and plural mismatches, Arabic punctuation and digits, French spacing are `measured`; suspect phrases and length risks are `candidate`. The folder goes in `--root`; there is no `--help`. |
| Evidence to code scanning | `to_sarif.mjs` | `node <skill>/scripts/to_sarif.mjs --in evidence.json [--in more.json] --out lumeni.sarif [--include measured\|candidate]`. SARIF 2.1.0: `measured` becomes `warning`, `candidate` becomes `note`. Probe runs are expanded into one result per element, viewport and state (`probe:contrast`, `probe:targets`, `axe:<id>`…); DOM results carry a logical location only, so code scanning may not show them: read them in the report instead. |
| Did the fixes work? | `lumeni_diff.mjs` | `node <skill>/scripts/lumeni_diff.mjs --before old.json --after new.json [--format md\|json]`. Buckets: fixed, stillFailing, new, notRechecked. A finding is *fixed* only if its location or state was re-checked. |
| React/JSX accessibility beyond Lumeni | `eslint-plugin-jsx-a11y` | Run with the project's own ESLint setup. |
| Physical CSS in RTL products beyond Lumeni | `stylelint-plugin-logical-css` | Flags physical `margin-left`/`right`, `text-align: left/right`. |
| Native mobile runtime | project test runners (Maestro, Detox, Flutter semantics) | Else rely on `static_audit` for `accessibilityLabel`, roles, target sizes, `I18nManager`. |

Report code findings as implementation facts at file and line. The rendered result and user impact stay **Inferred** until a runtime check. A clean run means "no finding from these checks", not "safe".

## Tier 2: live runtime
| Need | Tool | Use |
|---|---|---|
| Viewports, computed styles, axe, target boxes | `scripts/dom_probe.mjs` | `node <skill>/scripts/dom_probe.mjs --url <url> --out evidence.json [--wait networkidle\|load\|domcontentloaded\|selector:<css>] [--rtl-capable] [--id-prefix P]`. Waits for `networkidle` by default (15 s, then falls back to `load` and says so in `limits`). Renders 320x568, 412x915 and 1440x900; runs axe (WCAG 2.0 to 2.2 A/AA tags); measures interactive target boxes (24 px is the WCAG 2.5.8 candidate line, 44 px a touch guideline); computes text and placeholder contrast from computed colors; exercises states (hover, focus, dialogs, Escape and focus return, empty submit; after an empty submit, `error-not-announced` is a candidate when new error text is not in a `role="alert"`, not in a live region that existed before the submit, and focus did not move to it; `primary-cta-count` is a candidate when the first viewport shows more than one control marked primary by `data-variant="primary"`, `data-primary`, `.btn-primary`, `.button--primary` or a form's only submit, outside header, nav, toolbar and table) with `--states auto\|none`, replays a `--flow flow.json`, and saves `--screenshots <dir>`; reports `lang`, `dir`, horizontal overflow and, on RTL pages or with `--rtl-capable`, physical CSS rules and `left`/`right` offsets. |
| Add axe results from another run | `merge_axe.mjs` | `node <skill>/scripts/merge_axe.mjs --in probe.json --axe axe.json [--out merged.json]`. Appends `axe:<id>` entries as `measured`; impact is metadata, not severity. |
| Interactive browsing | Playwright MCP (`@playwright/mcp`) | Form states, keyboard walkthroughs, focus restoration. Probe output cannot replace a keyboard sequence. |
| Throttled mobile performance | Lighthouse CLI | Only when connectivity or low-end devices are in scope. Lab data, not field data. |
| Motion: reduced motion, interruption, RTL direction | `interrupt_probe.mjs` from the [Kinetia](https://github.com/YoussTech-Gn/Kinetia) skill, if it is installed | `node <kinetia>/scripts/interrupt_probe.mjs --url <url> --trigger <selector> --target <selector> --rtl --runs 3 --out motion.json`. Checks that reduced motion hides nothing, that a transition reversed 80 ms in does not jump, and that horizontal motion mirrors in RTL. Its report is Kinetia's own 1.0 shape (`checks[]` with PASS, FAIL, SKIPPED), not Lumeni's `evidence[]`: pass `motion.json` straight to `to_sarif --in` or `lumeni_diff`, which read it (FAIL becomes a measured `kinetia:<check>` finding; SKIPPED and NOT_APPLICABLE go to limits). If Kinetia is not installed, skip this row and say so. |

State checks and form submits run only on local URLs (`localhost`, `127.0.0.1`, `file:`) unless you pass `--states auto` or `--allow-submit` for a host you own, and the probe never clicks a control named delete, pay, buy or send.

Install for the probe (needs the owner's go-ahead, downloads a browser):

```sh
cd <skill>/scripts && npm install && npx playwright install chromium
```

Exit code 3 means a dependency is missing: fall back to Tier 0 or 1 and say so. Exit 2 is a usage error and 4 an internal error. `<skill>` is the installed `skills/lumeni/` folder.

### Using the output
- Each `evidence[]` entry has an E-ID (`P-01`, …), timestamp, viewport, sanitized URL and a `fingerprint` that stays the same across runs; the top level has a `runId`. Copy these into the evidence manifest; add role, build and steps yourself.
- `candidates` are **candidates**: `targetsUnder24` are under 24 px with no room around them; `targetsUnder24Spaced` are under 24 px but pass the WCAG 2.5.8 spacing test (a 24 px circle on each hits nothing), so they are touch-size candidates, not 2.5.8 failures. Check the inline and equivalent-control exceptions yourself. Text on a background image, a gradient, a translucent ancestor or translucent text goes to `manualContrast` with a reason and is never given a ratio; request a manual measurement there. Contrast against the bare browser canvas is labelled `canvas-default-white`.
- `limits` must be carried into the report. It also names caps the probe hit (first 400 text elements, 20 physical rules, unreadable cross-origin stylesheets).
- Treat the JSON as private: it can include selectors and text from the audited product. Redact before sharing.
