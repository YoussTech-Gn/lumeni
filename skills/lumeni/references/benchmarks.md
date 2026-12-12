# benchmarks.md: what reference companies have publicly documented

Load for a requested or decision-relevant comparison. Rule: compare an app to a *documented* reference (a guideline, a published case) and cite it. Never describe a reference app's screens from memory: open the reference app or its public documentation in this session, or leave the comparison out. "Big company did X" is a hypothesis for the owner's context, not a rule.

## 1. How to benchmark
1. Pick the reference *by job*, not by brand fame (a fintech app should be compared with a payments app, not with a social app).
2. Select a relevant requirement, platform guideline or comparable peer for the question at hand. Record why it applies. If access is blocked, say which comparison remains open.
3. Compare the same task (e.g., first transfer) step by step. Count only visible steps, fields and decisions. Report time to first value only when measured between defined events.
4. Record the source and date; note differences in audience (US/UK vs local).
5. Output "adopt / adapt / ignore" with a reason. Ignore is a valid answer.

## 2. Documented practices by organization
| Organization | What is publicly documented | Source | Transfers as |
|---|---|---|---|
| Apple | Platform rules: 44x44 pt controls (28x28 minimum) in iOS; 17 pt default text, 11 pt minimum; at least 200% text enlargement; contrast by size; RTL alignment by language; onboarding: teach through interactivity, short, skippable; loading: show something as soon as possible; sign-in only in exchange for value, delay it; in commerce apps wait until after purchase to ask for an account; Apple Pay as primary option when available; request health data only when needed | [P01], [P03], [P04], [P05], [P06], [P07], [P09] | Standard for iOS apps; cross-platform rules of thumb |
| Google (Material 3) | Mirroring and bidirectionality rules; localization principles (text expansion, CLDR formats, icons not neutral); 48 dp targets (excerpt only) | [P11], [P12], [P13] | Standard for Android apps and a strong i18n checklist |
| Google (web.dev) | Core Web Vitals thresholds; performance budgets; offline UX; throttled-network testing | [P15], [P16], [P17], [P18] | Measurable performance bar |
| Stripe | Moved from hand-picking colors to a perceptual color tool; audited its UI and found none of its default small-text colors, except black, met the 4.5 contrast threshold; built a color system balancing vibrant hues with accessibility | [B01] | Method: make accessibility a property of the token system, not of each screen |
| Airbnb | Design Language System created by a small group of designers and engineers to remove inconsistency across a growing team; reusable components; shared visual language so users understand a cohesive experience | [B02] | Method: shared components reduce inconsistent UX; useful when you find inconsistency across screens |
| Linear | "Opinionated software": purpose-built for specific use cases, guides users toward a default process; plain universal units of work (projects, teams) to flatten learning curves; (the method page itself was read only at table-of-contents level) | [B03], [B04] | Pattern for productivity/SaaS: fewer concepts, strong defaults. Hypothesis for others |
| Notion | Notion AI described as more than a "thin-wrapped API call on a blank text input"; AI as a customizable block; pre-packaged prompts plus free-form prompting; saved prompts to run with one click | [B05] | Pattern for AI features: pre-built actions plus free-form |
| GOV.UK / NHS | Open design systems with researched patterns: validation after submit with an error summary and focus moved to it; one thing per page; ask only what you need and ask once per journey; plain-language health content | [G01]-[G05] | Strong for forms and public-service flows; UK users |
| CGAP (not a company) | 21 principles for smartphone mobile-money UI/UX | [D01] | Practitioner guidance for mobile-money flows |
| GSMA | Industry reports on mobile money including Wave's entry in Senegal | [D05], [D06], [D07] | Context and market structure |
| Duolingo | Company-reported A/B test that separated the streak from the daily goal | [R17] | Case on engagement mechanics; see games and education playbooks |

## 3. What could not be sourced
- Orange Money, Free Money, M-Pesa and Wave product-design write-ups: not found, except GSMA/TechCabal on Wave's pricing and distribution [L03]. A designer's portfolio on an M-Pesa homepage exists [D10] but is low authority; use only as a prompt to look at the real app.
- Detailed internal decision data from Apple, Google, Stripe, Airbnb, Linear or Notion (what they tested and cut): the public pages above describe outcomes and principles, not test data. Do not say "tested by thousands of designers"; say "documented in X".
- Marketplace (Jumia and similar) design write-ups: not researched [L04].
