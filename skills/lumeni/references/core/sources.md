# sources.md: source registry

Use the registry for externally attributed claims. Lens weights and evaluator judgments are local choices. For a claim used in a report, record the ID, source type (standard, platform guide, original study, company case or secondary account), supporting criterion/section/page, scope, access status and last verified date if known. Preserve the historical check date below when relying on the packaged notes. If a pinpoint or current version matters and cannot be verified, narrow or omit the claim. When maintaining an entry, update the relevant locator, supported claim, status and date together. Record failed checks without replacing the last successful date.

Status values:
- **read**: page fetched and the cited parts read in full.
- **partly**: fetched; only the cited parts were read.
- **excerpt only**: seen only as a search-result excerpt (page not read, or not fetchable). Treat as a lead to verify, not as proof.
- **summary**: a public summary or excerpt of a book; the book itself was not read.
Checked 2026-12-01 (UTC). Reachability of every URL is re-checked in CI (`.github/workflows/link-check.yml`). A reachable URL does not prove the content renders or supports the claim; the status column reflects what was actually read.

## A. Methods and principles
| ID | Source | URL | Status |
|---|---|---|---|
| M01 | NN/g, 10 Usability Heuristics | https://www.nngroup.com/articles/ten-usability-heuristics/ | read |
| M02 | NN/g, Severity Ratings for Usability Problems | https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/ | read |
| M03 | NN/g, Cognitive Walkthroughs | https://www.nngroup.com/articles/cognitive-walkthroughs/ | read |
| M04 | NN/g, Usability Testing 101 | https://www.nngroup.com/articles/usability-testing-101/ | read |
| M05 | NN/g, Why You Only Need to Test with 5 Users | https://www.nngroup.com/articles/why-you-only-need-to-test-with-5-users/ | read |
| M06 | NN/g, 8 Design Guidelines for Complex Applications | https://www.nngroup.com/articles/complex-application-design/ | partly (list + guidelines 1-3) |
| M07 | NN/g, Dashboards: Making Charts and Graphs Easier to Understand | https://www.nngroup.com/articles/dashboards-preattentive/ | partly |
| M08 | Laws of UX | https://lawsofux.com/ | partly (index and one-line definitions) |
| M09 | Krug, Don't Make Me Think (public summary) | https://www.businessfloss.com/books/dont-make-me-think | summary |
| M10 | Norman, Design of Everyday Things, ch. 2 excerpt | https://stanfordhci.github.io/cs347-winter-2025/assets/docs/DesignofEveryDayThingsChapter2.pdf | partly (gulfs, conceptual model confirmed) |
| M11 | Refactoring UI (reader notes) | https://www.sglavoie.com/posts/book-summary-refactoring-ui/ | summary |
| M12 | Cooper, About Face (chapter PDF, not read) | https://www.paulos.net/teaching/2011/BID/readings/AboutFaceCh5.pdf | excerpt only |
| M13 | Impeccable, AI design anti-patterns (slop concept) | https://github.com/pbakaus/impeccable | partly (overview; concept credited, rule text not copied) |
| M14 | Expo skills, Native Slop: Named Anti-Pattern Tells | https://github.com/expo/skills/blob/main/plugins/expo/skills/expo-design-system/references/native-slop.md | read (20 tells) |
| M15 | NN/g, Response Times: The 3 Important Limits (1993) | https://www.nngroup.com/articles/response-times-3-important-limits/ | read (2026-12-14) |
| M16 | NN/g, Button States: Communicate Interaction (2025) | https://www.nngroup.com/articles/button-states-communicate-interaction/ | partly (2026-12-14: primary and secondary button hierarchy) |
| M17 | S. Hoober, Design for Fingers, Touch, and People, Part 1 (UXmatters, 2017) | https://www.uxmatters.com/mt/archives/2017/03/design-for-fingers-touch-and-people-part-1.php | excerpt only (2026-12-14) |

## B. Standards and platform guidelines
| ID | Source | URL | Status |
|---|---|---|---|
| W01 | W3C, WCAG 2.2 | https://www.w3.org/TR/WCAG22/ | partly (criteria text for 1.4.3, 1.4.4, 1.4.10, 1.4.11, 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8) |
| W02 | W3C, Understanding 2.5.8 Target Size (Minimum) | https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html | partly (loaded; WCAG text used) |
| W03 | W3C, Understanding SC 1.4.3, Success Criterion and Intent (informative companion to W01) | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html | partly, 2026-12-01: normal and large text, exceptions, placeholder text and unrounded threshold |
| P01 | Apple HIG, Accessibility | https://developer.apple.com/design/human-interface-guidelines/accessibility.md | read |
| P03 | Apple HIG, Onboarding | https://developer.apple.com/design/human-interface-guidelines/onboarding.md | read |
| P04 | Apple HIG, Right to left | https://developer.apple.com/design/human-interface-guidelines/right-to-left.md | partly (text alignment sections) |
| P05 | Apple HIG, Sign in with Apple | https://developer.apple.com/design/human-interface-guidelines/sign-in-with-apple.md | partly (best-practice bullets) |
| P06 | Apple HIG, Apple Pay | https://developer.apple.com/design/human-interface-guidelines/apple-pay.md | partly (best-practice bullets) |
| P07 | Apple HIG, HealthKit | https://developer.apple.com/design/human-interface-guidelines/healthkit.md | partly (best-practice bullets) |
| P08 | Apple HIG, Designing for games | https://developer.apple.com/design/human-interface-guidelines/designing-for-games.md | partly |
| P09 | Apple HIG, Loading | https://developer.apple.com/design/human-interface-guidelines/loading.md | read |
| P10 | Apple HIG, Charting data | https://developer.apple.com/design/human-interface-guidelines/charting-data.md | partly |
| P11 | Material Design 3, Bidirectionality & RTL | https://m3.material.io/foundations/layout/bidirectionality-rtl | read (via WebFetch; a plain curl returns an empty JS shell) |
| P12 | Material Design, Principles and Techniques for Effective Localization (2021) | https://m3.material.io/blog/localization-principles-techniques | read (via WebFetch) |
| P13 | Material Design 3, components pages (48 dp targets, density) | https://m3.material.io/components/icon-buttons/accessibility ; https://m3.material.io/components/toolbars/guidelines ; https://m3.material.io/foundations/designing/structure | excerpt only |
| P14 | Android Developers, Principles for improving app accessibility | https://developer.android.com/guide/topics/ui/accessibility/principles | read |
| P15 | web.dev, Web Vitals | https://web.dev/articles/vitals | read |
| P16 | web.dev, Performance budgets 101 | https://web.dev/articles/performance-budgets-101 | partly |
| P17 | web.dev, Offline UX design guidelines | https://web.dev/articles/offline-ux-design-guidelines | partly (section headings and a few paragraphs) |
| P18 | web.dev, Understanding low bandwidth and high latency | https://web.dev/articles/performance-poor-connectivity | partly (testing/emulation tooling) |
| P19 | Apple HIG, Privacy | https://developer.apple.com/design/human-interface-guidelines/privacy.md | partly (best-practice bullets) |
| I01 | W3C i18n, Structural markup and right-to-left text in HTML | https://www.w3.org/International/questions/qa-html-dir.html | read |
| I02 | W3C i18n, Inline markup and bidirectional text in HTML | https://www.w3.org/International/articles/inline-bidi-markup/ | excerpt only |
| I03 | W3C, Arabic & Persian Layout Requirements | https://www.w3.org/TR/alreq/ | partly (numerals, justification list) |
| I04 | W3C i18n, How to use Unicode controls for bidi text | https://www.w3.org/International/questions/qa-bidi-unicode-controls | read (2026-12-12) |
| I05 | Unicode CLDR, Language Plural Rules | https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html | excerpt only (2026-12-12; cross-checked with Node ICU 72.1 / CLDR 42.0) |
| I06 | Unicode CLDR, CLDR 34 Release Note (French grouping separator U+202F) | https://cldr.unicode.org/downloads/cldr-34 | excerpt only (2026-12-12) |
| I07 | W3C, Latin Script Gap Analysis (French punctuation spacing) | https://www.w3.org/TR/latn-gap/ | excerpt only (2026-12-12) |
| I08 | Unicode Standard, Arabic code chart (U+060C, U+061B, U+061F) | https://www.unicode.org/charts/PDF/U0600.pdf | excerpt only (2026-12-12) |
| P20 | Next.js, App Router `loading.js` | https://nextjs.org/docs/app/api-reference/file-conventions/loading | read |
| P21 | Next.js, App Router `error.js` | https://nextjs.org/docs/app/api-reference/file-conventions/error | read |
| P22 | Next.js, App Router `next/font` | https://nextjs.org/docs/app/api-reference/components/font | read |
| P23 | Next.js, App Router `next/image` | https://nextjs.org/docs/app/api-reference/components/image | partly (sizing, `fill`, `preload`/`priority`) |
| P24 | Next.js, App Router Internationalization | https://nextjs.org/docs/app/guides/internationalization | read |
| P25 | Next.js, `proxy.js` (formerly `middleware.js`) | https://nextjs.org/docs/app/api-reference/file-conventions/proxy | partly (Next.js 16 rename and convention) |
| P26 | React, form hooks (`useFormStatus`, `useActionState`, `useOptimistic`) | https://react.dev/reference/react-dom/hooks/useFormStatus ; https://react.dev/reference/react/useActionState ; https://react.dev/reference/react/useOptimistic | partly (signatures and pending/optimistic behavior) |
| P27 | Tailwind CSS, logical properties and `text-align` | https://tailwindcss.com/blog/tailwindcss-v3-3 ; https://tailwindcss.com/docs/text-align | partly (logical utility tables) |
| P28 | Android Developers, Display content edge-to-edge (SDK 35 / Android 15) | https://developer.android.com/develop/ui/views/layout/edge-to-edge | partly (SDK 35 enforcement and insets) |
| P29 | Expo, Safe areas | https://docs.expo.dev/develop/user-interface/safe-areas/ | read |
| P30 | Expo, Keyboard handling | https://docs.expo.dev/guides/keyboard-handling/ | read |
| P31 | Expo, Localization (`expo-localization`, SDK 58+ RTL) | https://docs.expo.dev/guides/localization/ ; https://docs.expo.dev/versions/latest/sdk/localization/ | read |
| P32 | React Native, Accessibility | https://reactnative.dev/docs/accessibility | partly (`accessibilityLabel`, `accessibilityRole`, `accessibilityState`, `accessibilityHint`, `accessibilityLanguage`) |
| P33 | React Native, `Modal`, `BackHandler`, `I18nManager` and `textAlign` | https://reactnative.dev/docs/modal ; https://reactnative.dev/docs/backhandler ; https://reactnative.dev/docs/i18nmanager ; https://reactnative.dev/docs/text-style-props | partly (props, reload and Android back behavior) |
| P34 | Jetpack Compose, Accessibility API defaults (48 dp `minimumInteractiveComponentSize`) | https://developer.android.com/develop/ui/compose/accessibility/api-defaults | partly (48 dp target size section) |
| P35 | Flutter, Accessibility (`Semantics`, `Directionality`, text scaling) | https://docs.flutter.dev/ui/accessibility-and-internationalization/accessibility | excerpt only |
| P36 | Android Developers, Android (Go edition) | https://developer.android.com/guide/topics/androidgo | read (2026-12-12) |
| P37 | Android Developers, Optimize app memory (Build for Billions) | https://developer.android.com/guide/topics/androidgo/optimize-memory | read (2026-12-12) |
| P38 | web.dev, Optimize web fonts | https://web.dev/learn/performance/optimize-web-fonts | read (2026-12-12) |
| P39 | web.dev, Image performance | https://web.dev/learn/performance/image-performance | excerpt only (2026-12-12) |
| P40 | React Native, ScrollView vs FlatList | https://reactnative.dev/docs/scrollview | excerpt only (2026-12-12) |
| P41 | React, `useTransition` and `<Suspense>` | https://react.dev/reference/react/useTransition ; https://react.dev/reference/react/Suspense | excerpt only (2026-12-14: preventing unwanted loading indicators and Suspense fallback behavior) |
| P42 | Android Developers, `ContentLoadingProgressBar` | https://developer.android.com/reference/androidx/core/widget/ContentLoadingProgressBar | partly (2026-12-14: class overview on minimum delay and minimum show time to avoid flashes) |
| P43 | MDN, `Window: beforeunload` event | https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeunload_event | excerpt only (2026-12-14: unsaved-changes dialog, sticky activation and mobile reliability) |
| P44 | React Router, Navigation Blocking (`useBlocker`) | https://reactrouter.com/how-to/navigation-blocking | excerpt only (2026-12-14: blocking in-app navigation when a form is dirty) |
| P45 | React Navigation, Preventing going back (`usePreventRemove`, `beforeRemove`) | https://reactnavigation.org/docs/preventing-going-back/ | excerpt only (2026-12-14: preventing screen removal on unsaved changes) |
| P46 | Android Developers, Build an offline-first app | https://developer.android.com/topic/architecture/data-layer/offline-first | partly (2026-12-14: queued writes, backoff retries and conflict resolution) |
| P47 | Next.js, App Router URL state and scroll (`useSearchParams`, `useRouter`, `<Link>`) | https://nextjs.org/docs/app/api-reference/functions/use-search-params ; https://nextjs.org/docs/app/api-reference/functions/use-router ; https://nextjs.org/docs/app/api-reference/components/link | partly (2026-12-14: searchParams, router.push/replace, scroll option and default scroll behavior) |
| P48 | nuqs, Type-safe search params state manager for React | https://nuqs.dev/ | excerpt only (2026-12-14: optional URL query-state helper for React and Next.js) |
| P49 | MDN, History API (`history.scrollRestoration`, `pushState`) | https://developer.mozilla.org/en-US/docs/Web/API/History/scrollRestoration ; https://developer.mozilla.org/en-US/docs/Web/API/History/pushState | read (2026-12-14: scrollRestoration auto/manual; pushState/replaceState) |
| P50 | MDN, CSS `overscroll-behavior` | https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overscroll-behavior | excerpt only (2026-12-14: contain/none preventing scroll chaining behind dialogs) |
| P51 | Expo Router, Navigating between pages and deep links | https://docs.expo.dev/router/basics/navigation/ | partly (2026-12-14: URL routes, useLocalSearchParams and deep linking) |
| P52 | Apple HIG, Buttons and Layout | https://developer.apple.com/design/human-interface-guidelines/buttons.md ; https://developer.apple.com/design/human-interface-guidelines/layout.md | partly (2026-12-14: prominent button limit and reading-order placement) |
| P53 | Material Design 3, All buttons | https://m3.material.io/components/all-buttons | excerpt only (2026-12-14: filled vs tonal emphasis, one high-emphasis button per screen) |
| P54 | W3C, Understanding WCAG 2.2 SC 3.3.1 & 4.1.3, ARIA19, ARIA21 | https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html ; https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html ; https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA19 ; https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21 | partly (2026-12-14: status-message scope, focus-change exceptions, live-region and aria-invalid/aria-describedby techniques) |
| P55 | MDN, ARIA live regions | https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions | partly (2026-12-14: polite vs assertive and role="alert" behavior) |

## C. Government and health service design systems; game accessibility
| ID | Source | URL | Status |
|---|---|---|---|
| G01 | GOV.UK Design System, Recover from validation errors | https://design-system.service.gov.uk/patterns/validation/ | read |
| G02 | GOV.UK Design System, Error message | https://design-system.service.gov.uk/components/error-message/ | read |
| G03 | GOV.UK Design System, Question pages | https://design-system.service.gov.uk/patterns/question-pages/ | read |
| G04 | GOV.UK Service Manual, Designing good questions | https://www.gov.uk/service-manual/design/designing-good-questions | read |
| G05 | NHS digital service manual, Health literacy | https://service-manual.nhs.uk/content/health-literacy | read |
| G06 | NHS digital service manual, How to make digital services accessible | https://service-manual.nhs.uk/accessibility/how-to-make-digital-services-accessible | partly (short page) |
| GA1 | Game Accessibility Guidelines, Full list | https://gameaccessibilityguidelines.com/full-list/ | partly (motor and cognitive basics) |
| GA2 | Xbox Accessibility Guidelines v3.2 | https://learn.microsoft.com/en-us/xbox/accessibility/guidelines | partly (introduction and structure) |

## D. Mobile money and financial inclusion
| ID | Source | URL | Status |
|---|---|---|---|
| D01 | CGAP, Smartphones & Mobile Money: Principles for UI/UX (v1.0, Oct 2016) | https://www.cgap.org/sites/default/files/publications/slidedeck/principlesofsmartphonedesign05oct16-161005230428.pdf | read (21 principle titles and key text) |
| D02 | CGAP, 3 Customer Insights for Better Mobile Money UI/UX in Pakistan | https://www.cgap.org/blog/3-customer-insights-for-better-mobile-money-uiux-in-pakistan | read |
| D03 | CGAP, For Mobile Banking, Lessons from Research into Illiteracy | https://www.cgap.org/blog/for-mobile-banking-lessons-research-illiteracy | read |
| D05 | GSMA, State of the Industry Report on Mobile Money 2025 | https://www.gsma.com/solutions-and-impact/connectivity-for-good/mobile-for-development/wp-content/uploads/2025/04/The-State-of-the-Industry-Report-2025_English.pdf | partly (regional table and executive summary) |
| D06 | GSMA, Disruption vs sustainability: Lessons from mobile money in West Africa (2024) | https://www.gsma.com/solutions-and-impact/connectivity-for-good/mobile-for-development/wp-content/uploads/2024/03/Disruption-vs-sustainability_-Lessons-from-mobile-money-in-West-Africa.pdf | partly (summary and Box 1) |
| D07 | GSMA, Women's trust of mobile money and agents in Nigeria and Senegal (2024) | https://www.gsma.com/solutions-and-impact/connectivity-for-good/mobile-for-development/wp-content/uploads/2024/01/Womens-Trust-of-Mobile-Money-and-Agents-in-Nigeria-and-Senegal_Eng.pdf | partly (executive summary) |
| D08 | TechCabal, How Wave became Francophone Africa's first unicorn (2021) | https://techcabal.com/2021/09/07/how-wave-became-francophone-africas-first-unicorn-startup/ | partly (news article, not primary) |
| D10 | M. Mbaire, M-PESA app homepage revamp (designer portfolio case study; low authority) | https://marymbaire.design/case-studies/mpesa-homepage | partly |

## E. Country and audience context (used by contexts/west-africa-senegal.md)
| ID | Source | URL | Status |
|---|---|---|---|
| C01 | DataReportal, Digital 2025: Senegal | https://datareportal.com/reports/digital-2025-senegal | read |
| C02 | A4AI, 2019 Affordability Report | https://adi.a4ai.org/affordability-report/report/2019/ | partly (one data point; 2019) |
| C03 | The Conversation, Wolof is reclaiming ground in Senegal as French wanes | https://theconversation.com/wolof-is-reclaiming-ground-in-senegal-as-the-french-language-wanes-194750 | read |
| C04 | Republic of Senegal, Constitution (loi 2001-03, modified), art. 1 | https://primature.sn/publications/lois-et-reglements/loi-ndeg-2001-03-du-22-janvier-2001-portant-constitution-modifiee | partly (language article) |
| C05 | Ooma, Top messaging apps by country (WhatsApp in Senegal) | https://www.ooma.com/blog/the-most-popular-messaging-apps-by-country/ | excerpt only |
| C06 | Gires Consulting, Senbaromètre n°5 (LinkedIn post) | https://fr.linkedin.com/posts/gires-consulting_giresconsulting-senbarometre-s%C3%A9n%C3%A9gal-activity-7416832858180317184-R6P3 | excerpt only |
| C07 | GSMA, Contribution to ITU GSR-25 (citing State of Mobile Internet Connectivity 2024: 3G share in LMICs and Sub-Saharan Africa) | https://www.itu.int/itu-d/meetings/gsr-25/wp-content/uploads/sites/33/2025/06/GSR-25_Contribution_Best-practice-Guidelines_GSMA.pdf | excerpt only (2026-12-12) |

## F. App-type research
| ID | Source | URL | Status |
|---|---|---|---|
| R01 | Baymard, Make "Guest Checkout" Prominent (Jan 2023) | https://baymard.com/research-articles/make-guest-checkout-prominent | read |
| R02 | Baymard, Checkout Optimization: Minimize Form Fields (Jun 2024) | https://baymard.com/research-articles/checkout-flow-average-form-fields | read |
| R03 | Baymard, Mark Both Required and Optional Fields | https://baymard.com/research-articles/required-optional-form-fields | partly |
| R05 | Baymard, Travel Site UX: 5 Best Practices | https://baymard.com/research-articles/travel-site-ux-best-practices | partly |
| R06 | Baymard, Food Delivery & Takeout UX Research (overview page) | https://baymard.com/research/online-food-delivery | partly (overview only; findings are paywalled) |
| R07 | MeasuringU, The UX of Restaurant Websites (Dec 2018, US) | https://measuringu.com/ux-restaurant/ | partly |
| R08 | NN/g, Menu-Design Checklist: 17 UX Guidelines (2024) | https://www.nngroup.com/articles/menu-design/ | partly (guidelines 1-10 read) |
| R09 | NN/g, Contact Us Page Guidelines (2019) | https://www.nngroup.com/articles/contact-us-pages/ | partly (section headings) |
| R10 | NN/g, 113 Design Guidelines for Homepage Usability | https://www.nngroup.com/articles/113-design-guidelines-homepage-usability/ | partly |
| R11 | NN/g, Infinite Scrolling: When to Use It, When to Avoid It | https://www.nngroup.com/articles/infinite-scrolling-tips/ | partly |
| R13 | NN/g, Intranet Usability Guidelines: New Findings From 57 Intranets | https://www.nngroup.com/articles/intranet-usability-guidelines/ | partly |
| R14 | NN/g, Return on Investment for Usability | https://www.nngroup.com/articles/return-on-investment-for-usability/ | partly |
| R15 | NN/g, Usability for Senior Citizens (data from 2012-13; dated) | https://www.nngroup.com/articles/usability-seniors-improvements/ | partly |
| R16 | NN/g, Designing for Kids: Cognitive Considerations | https://www.nngroup.com/articles/kids-cognition/ | read |
| R17 | Duolingo blog, Improving the streak | https://blog.duolingo.com/improving-the-streak/ | read (company-reported A/B test) |
| R19 | Carbon Design System, Empty states | https://www.carbondesignsystem.com/building-blocks/core/patterns/empty-states | partly |
| R20 | MeasuringU, UX and Net Promoter Benchmarks of Food Delivery Services (Mar 2021, 220 US participants) | https://measuringu.com/food-delivery-benchmarks-2021/ | partly |

## G. Reference companies
| ID | Source | URL | Status |
|---|---|---|---|
| B01 | Stripe, Designing accessible color systems (2019) | https://stripe.com/blog/accessible-color-systems | read |
| B02 | K. Saarinen, Creating the Airbnb Design System (2016) | https://karrisaarinen.com/posts/building-airbnb-design-system/ | read |
| B03 | Figma blog, The Linear Method: Opinionated Software | https://www.figma.com/blog/the-linear-method-opinionated-software/ | read |
| B04 | Linear, The Linear Method | https://linear.app/method | partly (table of contents only) |
| B05 | Notion, The design thinking behind Notion AI (2023) | https://www.notion.com/blog/the-design-thinking-behind-notion-ai | read |

## L. Source gaps and follow-up checks
L01 is a cited source; L03 to L06 record what was *not* researched. Keep the IDs stable because playbooks cite them.

| ID | Source | Problem | How used |
|---|---|---|---|
| L01 | FTC, Bringing Dark Patterns to Light (September 2022), US agency staff report. https://www.ftc.gov/reports/bringing-dark-patterns-light | Original fetch failed. Partly read at the official PDF on 2026-12-01. | Introduction and selected Appendix A/B examples support inspecting misleading countdowns, late fees and cancellation obstacles. They do not establish intent, severity or a violation in the audited product. |
| L03 | Orange Money, M-Pesa, Moov, Free Money: official product design write-ups | None found that document UX decisions. | Not claimed. Only GSMA's statement that incumbents cut fees after Wave (D06). |
| L04 | Marketplace-specific UX research (Jumia, etc.) | Not researched in depth. | Marketplace guidance reuses e-commerce and trust sources and is flagged as such. |
| L05 | Wolof orthography (Latin vs Wolofal/Arabic script) and font support | No source fetched. | Treated as an Unknown to ask the owner; not asserted. |
| L06 | Children's online privacy law, health-claims regulation, payment regulation in the owner's market | Not researched. | Flagged as "check locally" in playbooks. |
