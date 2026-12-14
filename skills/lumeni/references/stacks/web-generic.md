# Stack: generic web

Load with [guardrails](../build/guardrails.md) for any web framework without a dedicated stack file (Vite, Astro, Vue, Svelte, Remix, static HTML/CSS). For WCAG 2.2 AA criteria and exceptions, see [accessibility](../core/accessibility.md); for tool commands and probe limits, see [tooling](../tooling.md).

## 1. Semantics, naming and landmarks

- **Native controls and accessible names.** Use `<button>` for actions and `<a href>` for navigation instead of clickable `<div>` or `<span>` elements. Give every icon-only button or link an accessible name (`aria-label` or visually hidden text), and structure pages with one `<main>`, landmarks and an ordered heading hierarchy [W01]. Run `eslint-plugin-jsx-a11y` if the project already uses ESLint.
  Why: non-semantic handlers and unnamed icons are invisible or unusable with keyboards and screen readers.
  Check: `static_audit:web:icon-only-name`, `static_audit:web:div-onclick`, `probe:axe`

## 2. Forms and validation

- **Visible labels and actionable errors.** Pair every input with a visible `<label for>` (or a wrapping `<label>`); never use `placeholder` as the only label. Place field errors inline next to the input, associate them with `aria-describedby`, and prevent double submits during pending requests. Measure placeholder contrast too [W03].
  Why: placeholder labels disappear as soon as typing starts and low-contrast hints are unreadable.
  Check: `static_audit:web:placeholder-as-label`, `static_audit:web:paste-blocked`, `probe:empty-submit`, `probe:error-not-announced`, `probe:placeholder-contrast`

## 3. Keyboard, focus and dialogs

- **Full keyboard loop.** Every interactive control is reachable by `Tab`, shows a visible focus indicator not hidden by sticky headers (WCAG 2.4.11) [W01], and focus is never trapped outside an active modal dialog. Modal dialogs close on `Escape` and restore focus to the trigger that opened them.
  Why: broken focus order or a missing `Escape` dismissal locks keyboard users out of the page.
  Check: `probe:no-visible-focus`, `probe:focus-trap`, `probe:escape-does-not-close`, `probe:focus-not-restored`, `manual:complete the primary task using only Tab, Shift+Tab, Enter, Space and Escape`
- **Contain scroll inside dialogs and drawers.** Prevent the background page from scrolling behind an open scrollable dialog or drawer by setting `overscroll-behavior: contain` on the overlay's scroll container [P50] (paired with body scroll locking where needed).
  Why: scroll chaining shifts the underlying page and disorients users when the overlay closes.
  Check: `manual:scroll past the top and bottom of a scrollable dialog or drawer and verify the background page does not move`

## 4. Contrast, tokens and typography

- **Measured contrast and tokenized styles.** Use semantic color, spacing and type tokens with light and dark pairs instead of raw hex values or ad-hoc pixel sizes. Measure contrast from computed colors (4.5:1 normal text, 3:1 large text and UI components, see [accessibility](../core/accessibility.md)) [W01], [W03], including hover and focus states. Manually verify text over images, gradients or translucent layers reported as `manual-contrast`. Never apply `letter-spacing` to Arabic text.
  Why: guessed contrast hides failures and letter-spaced Arabic breaks glyph joining.
  Check: `static_audit:style:type-literals`, `static_audit:style:spacing-literals`, `static_audit:style:hardcoded-color`, `static_audit:web:arabic-letterspacing`, `probe:contrast`, `probe:hover-contrast`, `probe:manual-contrast`

## 5. Viewport, reflow and targets

- **Allow zoom and reflow at 320 px.** Never set `user-scalable=no` or `maximum-scale=1` in the viewport meta tag. Content reflows at 320 CSS px without horizontal scrolling (WCAG 1.4.10) [W01]. Keep pointer targets at least 24×24 CSS px (WCAG 2.5.8, with its spacing and inline exceptions checked) [W02] and prefer 44×44 CSS px on touch-heavy views (*Judgment*).
  Why: blocked zoom and tiny targets make mobile and low-vision use fail.
  Check: `static_audit:web:viewport-zoom-blocked`, `probe:overflow`, `probe:targets`

## 6. Direction and logical CSS

- **Document `lang`/`dir` and logical layout.** Set `<html lang="…" dir="ltr|rtl">` for the active locale [I01]. Use CSS logical properties (`margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `text-align: start`) and Tailwind logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`) [P27]. Run `stylelint-plugin-logical-css` if Stylelint is already configured.
  Why: physical `left`/`right` rules invert spacing and alignment in RTL languages.
  Check: `static_audit:web:physical-css`, `static_audit:web:tailwind-physical`, `probe:physical-css`, `probe:physical-offset`

## 7. Motion and performance

- **Reduced motion and Core Web Vitals.** Respect `@media (prefers-reduced-motion: reduce)` and animate `transform` and `opacity` only. If [Kinetia](https://github.com/YoussTech-Gn/Kinetia) is installed, run its `interrupt_probe.mjs` (see [tooling](../tooling.md)). Target Core Web Vitals at p75 field data: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 [P15]; Lighthouse is lab only.
  Why: unguarded motion triggers vestibular discomfort and layout shifts hurt slow connections.
  Check: `static_audit:web:reduced-motion`, `manual:verify that prefers-reduced-motion hides nothing, and check field Core Web Vitals or label Lighthouse as lab only`

## 8. URL state and scroll restoration

- **Sync view state with the History API.** Keep filters, tabs, sort order and pagination in the URL using `history.replaceState` for incremental filter tweaks and `history.pushState` for distinct navigation steps so refresh, Back and shared links preserve the view [P49].
  Why: keeping view state only in memory loses the user's place on reload or Back.
  Check: `manual:change filters and sort, reload and open the URL in a new tab, then press Back and verify the view restores`
- **Preserve scroll position on Back.** Leave `history.scrollRestoration` at its default `"auto"` for standard pages; use `"manual"` only when client-rendered or virtualized lists hydrate after Back and must restore a saved offset once items render [P49].
  Why: resetting scroll to the top on Back forces users to hunt for their place in long lists.
  Check: `manual:scroll a list, open an item, press Back and verify scroll position returns to the item`
