# Playbook: SaaS, B2B and dashboards
Load for subscription software, admin consoles used by customers, analytics and reporting products.

## Lens weights (judgment)
UX: **task efficiency for repeat use (high)**, learnability for new accounts (high), information architecture and findability (high), error recovery/undo (high), permissions and roles (medium-high), delight (low).
UI: **information hierarchy and density (high)**, data visualization legibility (high), consistent components/states (high), empty/loading/error states (high), brand (low).

## Sourced practice
- NN/g's eight guidelines for complex apps: promote learning by doing; help users adopt more efficient methods; flexible and fluid pathways; help users track actions and thought; coordinate transitions among tools; reduce clutter without reducing capability; ease the move between primary and secondary information; make important information salient [M06].
- Dashboards: pre-attentive attributes; length and 2D position convey quantity quickly, color/shape/grouping convey category [M07]; Apple: make charts accessible and keep them simple [P10].
- Empty states: use them for first use, confirmation and errors; say what will appear and the next action [R19 Carbon].
- "Opinionated" defaults: Linear says purpose-built software guides users toward a default process and uses universal units of work to reduce jargon [B03]. Hypothesis for your product.
- Shared component system: Airbnb's DLS rationale (consistency, speed) [B02]; Stripe's color token approach for contrast [B01].
- Forms: GOV.UK validation and question patterns apply to settings and billing forms [G01]-[G04].
- Accessibility: WCAG 2.2 AA is often a contractual B2B requirement (check with owner); see accessibility.md.

## Common failures
Onboarding that shows an empty dashboard with no next step; no saved views/filters; charts that rely on color alone; jargon labels (internal terminology); destructive actions without undo or confirmation scope; bulk actions missing; no keyboard shortcuts for power users (hypothesis); permissions errors that do not say who can grant access; inconsistent table behavior (sorting, pagination, selection); settings sprawl; tiny hit targets in dense tables.

## Benchmarks
Peers: ask owner; Linear/Notion for opinionated defaults [B03, B05]; Carbon design system for empty states [R19]. Data about conversion or retention results of these patterns was not found; do not claim any.

## Gaps
Pricing-page and trial-conversion UX; role-based access patterns; enterprise procurement/accessibility paperwork.
