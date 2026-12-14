# Build guardrails

Load in Build mode with the stack file. Each rule has a stable ID, the rule, why it matters in one line, and a `Check:` that names how it is verified: `static_audit:<ruleId>`, `copy_lint:<ruleId>`, `probe:<check>` or `manual:<procedure>`. A rule ID never changes meaning; retire it instead of reusing it. Values marked *Judgment* are Lumeni defaults, not standards.

## Type

**LUM-TYPE-01.** One type scale of at least 4 steps from tokens. Body text at least 16 px on the web and 16 pt/sp on mobile; body line height 1.4 to 1.6 (*Judgment*). Arabic body text gets more line height than Latin; verify on a device.
Why: ad-hoc sizes break hierarchy and small body text fails low-vision and low-end screens.
Check: static_audit:style:type-literals

**LUM-TYPE-02.** The font covers every shipped script (Arabic, Latin with French diacritics). No faux bold or italic for Arabic. No `letter-spacing` on Arabic; it breaks letter joining.
Why: missing glyphs show as boxes and spaced Arabic is unreadable.
Check: static_audit:web:arabic-letterspacing, manual:render the ar strings and look for missing glyphs and broken joins

## Space and hierarchy

**LUM-SPACE-01.** Spacing from a scale; gap between rows < gap between groups < gap between sections.
Why: one spacing value everywhere hides grouping.
Check: static_audit:style:spacing-literals, manual:compare row, group and section gaps on one screen

**LUM-HIER-01.** One primary action per view. Destructive actions are never styled as primary.
Why: competing primaries slow the task and invite costly mistakes.
Check: probe:primary-cta-count, manual:list the filled or high-emphasis buttons on each view

## States

**LUM-STATE-01.** Every data-driven view implements loading, empty, error with retry, and success. Loading is not empty: no "No items" flash during the first fetch. See [states](states.md).
Why: missing states strand users on slow networks and after failures.
Check: static_audit:nextjs:segment-states, static_audit:rn:state-branches

**LUM-STATE-02.** Offline and slow network: keep stale content while revalidating, show the age of cached data, and let the user trigger retries.
Why: users on unstable 3G/4G otherwise lose what they already had.
Check: manual:load the view, go offline, reload, and confirm stale content, its age and a retry control

**LUM-STATE-03.** Writes never lose user input: warn before leaving a form with unsaved changes, keep form values across an expired session, roll back a failed optimistic update with an inline error, and queue offline writes with per-item status and a conflict choice. See [states](states.md) §4.
Why: accidental navigation, session expiry or a dropped connection otherwise wipes finished work or leaves a false confirmation.
Check: manual:edit a form and try Back and closing the tab, expire the session before submit, force an optimistic write to fail, and submit offline then reconnect with a changed server copy

## Forms

**LUM-FORM-01.** Visible labels (a placeholder is not a label); inline field errors that name the fix; a pending state on submit; no double submit.
Why: placeholder labels vanish on input and duplicate submits can move money twice.
Check: static_audit:web:placeholder-as-label, static_audit:web:paste-blocked, static_audit:nextjs:form-pending, probe:empty-submit, probe:error-not-announced

## Touch and accessibility

**LUM-TOUCH-01.** Touch targets at least 44×44 pt on iOS and 48×48 dp on Android; on the web at least 24×24 CSS px (WCAG 2.5.8) with its exceptions checked.
Why: small targets cause mis-taps, worst for motor-impaired and one-handed use.
Check: probe:targets, static_audit:rn:touch-target-hitslop

**LUM-A11Y-01.** Every interactive element has an accessible name and role; icon-only controls are labelled; state is exposed (`aria-*` on the web, `accessibilityState` in React Native).
Why: screen-reader users cannot use an unnamed control.
Check: static_audit:web:icon-only-name, static_audit:web:div-onclick, static_audit:rn:icon-only-label

**LUM-A11Y-02.** Text scaling is never disabled (`allowFontScaling={false}`, `maximum-scale=1`, `user-scalable=no`).
Why: users who enlarge text lose the content.
Check: static_audit:rn:font-scaling-disabled, static_audit:web:viewport-zoom-blocked

## Color and motion

**LUM-COLOR-01.** Semantic color tokens with light and dark pairs; no hard-coded `#fff` or `#000` in components; contrast measured, never guessed.
Why: literals break dark mode and guessed contrast hides failures.
Check: static_audit:rn:hardcoded-color, static_audit:style:hardcoded-color, probe:contrast

**LUM-MOTION-01.** Animate transform and opacity only; respect reduced motion; keep entrance animations for rare moments.
Why: layout animation janks on low-end Android and motion can trigger vestibular symptoms.
Check: static_audit:web:reduced-motion, manual:run Kinetia's interrupt probe if it is installed

## Direction and copy

**LUM-DIR-01.** Logical direction everywhere: CSS logical properties; Tailwind `ms-`, `me-`, `ps-`, `pe-`, `start-`, `end-`, `text-start`, `text-end`; React Native `marginStart`, `marginEnd`, `paddingStart`, `paddingEnd`, `start`, `end`. Mirror directional icons only.
Why: physical properties break the layout in Arabic.
Check: static_audit:web:physical-css, static_audit:web:tailwind-physical, static_audit:rn:physical-style, static_audit:rn:directional-icon, probe:physical-css

**LUM-COPY-01.** Every user-visible string goes through the i18n layer; no sentence built by concatenation; ICU plurals.
Why: concatenated and hard-coded strings cannot be translated correctly.
Check: copy_lint:copy:concatenation, copy_lint:copy:plural-categories, static_audit:rn:hardcoded-string

## Performance

**LUM-PERF-01.** Web: no layout shift from images or fonts; Core Web Vitals at p75: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1. Mobile: virtualize long lists and keep heavy work out of list items.
Why: slow, jumping screens cost the most on low-end devices and expensive data.
Check: static_audit:nextjs:image-dimensions, static_audit:nextjs:font-loader, static_audit:rn:scrollview-map
