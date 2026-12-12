# tooling.md: optional measurement tools

Load only for Tier 1 or Tier 2 work. Tier 0 needs none of this. Rule: detect what the project already has (`package.json`, installed binaries, connected MCP servers) and install or run a tool **only when the scoped audit needs it and the owner allows it**. Report which tool ran, its version if known, and what it cannot show. A tool result is a measurement of the DOM or code, never a screen-reader test and never a conformance claim.

## Tier 1: static code
| Need | Tool | Use |
|---|---|---|
| React/JSX accessibility | `eslint-plugin-jsx-a11y` | Non-semantic click handlers, missing labels, invalid ARIA props. Run with the project's own ESLint setup. |
| Physical CSS in RTL products | `stylelint-plugin-logical-css` | Flags physical `margin-left`/`right`, `text-align: left/right`. Fallback: grep for the same properties. |
| Untranslated strings | grep | Literal visible strings in components, string-concatenated sentences, images containing text. |
| Icon-only controls | grep | Buttons and links with no text and no `aria-label`. |
| Native mobile | project test runners (Maestro, Detox, Flutter semantics) | Else static: `accessibilityLabel`, `accessibilityRole`, target sizes, `I18nManager` or `Directionality` use. |

Report code findings as implementation facts at file and line. The rendered result and user impact stay **Inferred** until a runtime check.

## Tier 2: live runtime
| Need | Tool | Use |
|---|---|---|
| Viewports, computed styles, axe, target boxes | `scripts/dom_probe.mjs` | `node <skill>/scripts/dom_probe.mjs --url <url> --out evidence.json [--wait networkidle\|load\|domcontentloaded\|selector:<css>] [--rtl-capable] [--id-prefix P]`. Waits for `networkidle` by default (15 s, then falls back to `load` and says so in `limits`). Renders 320x568, 412x915 and 1440x900; runs axe (WCAG 2.0 to 2.2 A/AA tags); measures interactive target boxes (24 px is the WCAG 2.5.8 candidate line, 44 px a touch guideline); computes text and placeholder contrast from computed colors; reports `lang`, `dir`, horizontal overflow and, on RTL pages or with `--rtl-capable`, physical CSS rules and `left`/`right` offsets. |
| Interactive browsing | Playwright MCP (`@playwright/mcp`) | Form states, keyboard walkthroughs, focus restoration. Probe output cannot replace a keyboard sequence. |
| Throttled mobile performance | Lighthouse CLI | Only when connectivity or low-end devices are in scope. Lab data, not field data. |
| Motion: reduced motion, interruption, RTL direction | `interrupt_probe.mjs` from the [Kinetia](https://github.com/YoussTech-Gn/Kinetia) skill, if it is installed | `node <kinetia>/scripts/interrupt_probe.mjs --url <url> --trigger <selector> --target <selector> --rtl --runs 3 --out motion.json`. Checks that reduced motion hides nothing, that a transition reversed 80 ms in does not jump, and that horizontal motion mirrors in RTL. Its JSON has the same `checks[]` and `limits` shape; copy its entries into the evidence manifest by hand (automatic merge is planned for a later version). If Kinetia is not installed, skip this row and say so. |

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
