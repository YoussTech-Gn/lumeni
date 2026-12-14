# Stack: Next.js App Router

Load with [guardrails](../build/guardrails.md) when `package.json` depends on `next`. Apply these rules alongside the shared guardrails. Every item states the rule, why it matters, and how to check it.

## 1. Route segment states

- **Segment loading UI.** Every `app/` route segment whose `page.tsx` awaits data has a sibling or ancestor `loading.tsx` so Suspense streams an instant fallback while the segment resolves [P20]. Prefer granular `<Suspense>` boundaries around slow widgets instead of blocking the whole page behind one spinner [P20].
  Why: unstreamed awaits freeze navigation on slow connections.
  Check: `static_audit:nextjs:segment-states`, `manual:throttle to slow 3G, navigate to the route, and verify a skeleton or shell appears before data resolves`
- **Segment error boundary.** Every data-fetching segment has an `error.tsx` Client Component that offers recovery via `retry()` (stable in Next.js 16.3+, re-fetches and re-renders) or `reset()` (clears error state in earlier versions) [P21]. Remember that `error.tsx` does not wrap `layout.tsx` or `template.tsx` in the same segment; use `app/global-error.tsx` (with its own `<html>` and `<body>`) for root layout failures [P21].
  Why: uncaught render or fetch errors otherwise strand the user on a generic crash screen.
  Check: `static_audit:nextjs:segment-states`, `manual:force a segment error and verify the retry button recovers the view`
- **Dynamic not-found state.** Dynamic route segments (`[id]`, `[slug]`) include `not-found.tsx` and call `notFound()` when a record or locale is missing [P24].
  Why: invalid URLs otherwise fall through to a generic 404 or throw an unhandled error.
  Check: `static_audit:nextjs:not-found-dynamic`

See [states](../build/states.md) for loading, empty, error, offline, partial and permission patterns.

## 2. Server and Client UX boundary

- **Keep pages and layouts on the server.** Putting `"use client"` at the top of `page.tsx` or `layout.tsx` ships the whole route tree as client JavaScript and delays interactivity. Push `"use client"` down to leaf interactive islands (forms, menus, toggles).
  Why: oversized client bundles hurt Time to Interactive and INP on low-end mobile devices.
  Check: `static_audit:nextjs:client-page`, `manual:inspect "use client" boundaries and confirm static layout and data shells stay Server Components`
- **Performance depth.** Defer React and Next.js rendering and waterfall performance rules to Vercel's [`react-best-practices`](https://github.com/vercel-labs/agent-skills/blob/main/skills/react-best-practices/SKILL.md) skill; do not duplicate them here.
  Why: keeps Lumeni focused on user-facing quality without drifting from upstream performance guidance.
  Check: `manual:apply vercel-labs react-best-practices if installed`

## 3. Forms

- **Pending state and double-submit protection.** Forms using Server Actions or `<form action={...}>` show a pending state and disable repeat submits using `useFormStatus` (from `react-dom`, inside a child component of `<form>`) or `useActionState` (`isPending`, from `react`) [P26].
  Why: unguarded submits invite duplicate orders, payments or messages on slow networks.
  Check: `static_audit:nextjs:form-pending`, `manual:submit on a throttled connection and verify the button disables and shows pending feedback`
- **Inline field errors and visible labels.** Return structured validation errors from the action and render them next to the offending field; never rely on `placeholder` as the label.
  Why: placeholder text vanishes on input and form-level toasts hide which field failed.
  Check: `static_audit:web:placeholder-as-label`, `probe:empty-submit`
- **Optimistic UI only when reversible.** Use `useOptimistic` (from `react`) only for low-risk reversible actions (likes, bookmarks, filters) and roll back cleanly on failure [P26]. Never apply optimistic confirmation to payments, transfers or deletions.
  Why: fake confirmation on irreversible actions causes financial or data-loss confusion when the request fails.
  Check: `manual:inspect every useOptimistic call and confirm the action is reversible and restores state on error`

## 4. Images and fonts (CLS)

- **Sized `next/image`.** Render content images with `next/image` supplying explicit `width` and `height`, or `fill` inside a sized parent with `sizes` [P23]. Set `preload` (Next.js 16+) or `priority` (earlier versions) only on the above-the-fold LCP image [P23]. Flag raw `<img>` tags in `app/` as candidates.
  Why: unsized images cause layout shift and unprioritized heroes delay LCP.
  Check: `static_audit:nextjs:image-dimensions`, `static_audit:nextjs:raw-img`
- **Self-hosted `next/font`.** Load fonts through `next/font/google` or `next/font/local` so Next.js self-hosts files and generates metric-adjusted fallbacks (`adjustFontFallback`) with zero layout shift [P22]. Include `"arabic"` in `subsets` whenever an `ar` locale ships and the font supports it [P22]. Never load Google Fonts via `<link>`.
  Why: external font `<link>` tags add blocking network hops and cause text reflow.
  Check: `static_audit:nextjs:font-loader`, `manual:inspect the network tab for external font requests and verify Arabic glyphs render`

## 5. Internationalization and direction

- **Root `<html lang dir>`.** In `app/[lang]/layout.tsx`, set both `lang={lang}` and `dir={dir}` (`"rtl"` for RTL locales, `"ltr"` otherwise) from the active route parameter [P24], [I01]. A hard-coded `lang="en"` in a multi-locale app is a defect.
  Why: browsers and screen readers need `lang` and `dir` for pronunciation, punctuation and mirroring.
  Check: `static_audit:nextjs:html-lang-dir`
- **Locale negotiation in `proxy`.** Starting in Next.js 16, `middleware.ts|js` is renamed to `proxy.ts|js` [P25]. Negotiate locale from `Accept-Language` in `proxy` (or `middleware` on Next.js 15 and earlier), and honor an explicit user-choice cookie over the browser header [P24], [P25].
  Why: overriding a user's saved language choice with browser headers traps multilingual users.
  Check: `manual:switch locale, reload with a different Accept-Language header, and verify the chosen locale persists`
- **Localized metadata and formatting.** Export `generateMetadata` with localized titles, descriptions and `alternates` links. Format numbers, currencies and dates with `Intl.NumberFormat` and `Intl.DateTimeFormat` using the active locale. The West African CFA franc (`XOF`) is shown without minor units in common usage; confirm the exact format with the product owner (*Judgment*).
  Why: unlocalized metadata hurts discoverability and wrong currency decimals confuse pricing.
  Check: `manual:inspect the rendered title, alternate links and formatted amounts per locale`

## 6. Logical CSS

- **Logical properties and Tailwind utilities.** Use CSS logical properties (`margin-inline-start`, `padding-inline-end`, `inset-inline-start`, `text-align: start`) and Tailwind v3.3+ logical utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`) [P27]. Reserve `rtl:` and `ltr:` variants for genuine exceptions. Mirror only directional icons (back arrows, chevrons) with `rtl:-scale-x-100`, never symmetric icons or media controls.
  Why: physical `left`/`right` utilities break alignment and spacing in Arabic layouts.
  Check: `static_audit:web:physical-css`, `static_audit:web:tailwind-physical`, `probe:physical-css`, `probe:physical-offset`

## 7. Core Web Vitals

- **Field thresholds.** Target Core Web Vitals at the 75th percentile of real-user field data: LCP ≤ 2.5 s, INP ≤ 200 ms, CLS ≤ 0.1 [P15]. Field data beats lab data; Lighthouse is lab only (see [tooling](../tooling.md)).
  Why: lab runs on fast desktops hide real latency and jank on mid-range mobile devices.
  Check: `static_audit:nextjs:image-dimensions`, `static_audit:nextjs:font-loader`, `manual:check RUM or CrUX p75 metrics when available; label Lighthouse runs as lab only`

## 8. Accessibility specifics

Apply [accessibility](../core/accessibility.md) for WCAG 2.2 AA rules, plus these App Router checks:

- **Route-change focus and live announcements.** After client-side `<Link>` navigation, verify focus lands on the main heading or skip link when the default does not; announce async search, filter or toast updates in an `aria-live` region.
  Why: SPA transitions leave keyboard and screen-reader users stranded at the old scroll or focus position.
  Check: `manual:navigate by keyboard across two routes and verify focus placement and live-region announcements`
- **Dialog focus restoration and static linting.** Restore focus to the trigger after closing a dialog or drawer; run `eslint-plugin-jsx-a11y` if the project already uses ESLint (see [tooling](../tooling.md)). Keep color, spacing and type tokens consistent and honor reduced motion.
  Why: lost focus forces keyboard users to tab from the top of the document on every close.
  Check: `static_audit:web:icon-only-name`, `static_audit:web:viewport-zoom-blocked`, `static_audit:web:reduced-motion`, `static_audit:style:type-literals`, `static_audit:style:spacing-literals`, `static_audit:style:hardcoded-color`, `probe:axe`, `probe:no-visible-focus`, `probe:focus-not-restored`, `probe:escape-does-not-close`

## 9. URL state and scroll restoration

- **Keep view state in the URL.** Store filters, tabs, sort order and pagination in URL query parameters (`searchParams` in `page.tsx`, `useSearchParams` inside `<Suspense>` in Client Components) so Back, refresh and shared links keep the same view [P47]. Use `router.replace(..., { scroll: false })` for frequent filter changes so Back does not step through every tweak, and `router.push` for distinct view transitions [P47]. Optional libraries such as `nuqs` can type-check query state [P48].
  Why: keeping filters only in React state breaks refresh, Back and link sharing.
  Check: `manual:set a filter, sort and page, reload and share the URL, then press Back and verify the view restores`
- **Scroll restoration on Back.** App Router maintains scroll position on Back/Forward and scrolls to the top of a new segment unless `scroll={false}` (`<Link>`) or `scroll: false` (`router.push`/`replace`) is passed; set `scroll-padding-top` for sticky headers [P47]. Restoration breaks when client-fetched lists mount with zero height after Back; reserve list height or restore scroll once items render (*Judgment*).
  Why: jumping back to the top of a long list forces users to re-scroll after inspecting an item.
  Check: `manual:scroll a list, open an item, press Back and verify scroll returns to the item`
