# Playbook: local-business and lead-generation sites
Load for brochure sites, clinics, restaurants, shops, agencies, service providers, landing pages whose goal is a call, message, visit, booking or form submission.

## Lens weights (judgment)
UX: **the single conversion path (high)**, findability of contact, location and hours (high), credibility and trust cues (high), mobile speed (high), language fit (high), form brevity (high).
UI: above-the-fold clarity of what/where/how to contact (high), tap-friendly contact actions (high), legible contrast outdoors (medium-high), image weight (high), brand polish (medium).

## Sourced practice
- Contact page: users expect address, phone and email visible; do not replace them with only a form or chat; include chat/social if available and reliable; place it where users expect [R09 partly; NN/g B2B research, US].
- Homepage as front page: an editor decides priority content; the homepage is often the first and last chance to attract a customer [R10 partly].
- Restaurants (US 2018): the top reasons to visit were ordering (69%), viewing the menu (51%) and finding a location (23%): make the menu and the location/hours reachable without extra steps [R07]. For non-ordering local sites, this is a hypothesis to test with your own analytics.
- Navigation: visible primary navigation, current location indicated, familiar wording [R08].
- Forms: ask only what you need; one thing per page for long journeys; validation after submit with an error summary [G01], [G03], [G04]; do not ask twice (WCAG 3.3.7) [W01].
- Performance: use a mobile budget on baseline devices and slow networks and test under throttling [P16], [P18]; Core Web Vitals thresholds [P15].
- Language: if the audience is bilingual, show a visible language switch and keep contact info identical in each language [rtl-and-localization.md section 6].
- Dark patterns: pop-ups that block contact info, fake scarcity or fake reviews: report only if observed; The FTC discusses unsupported scarcity claims [L01 partly].

## Common failures
Phone number as an image or not tappable (hypothesis; check on device); hours/location only in a PDF or image; contact form as the only channel with no confirmation; carousel hiding the main CTA; map embed that blocks scroll on touch; huge unoptimized photos; outdated hours/prices; no clear service area; claims without proof (testimonials with no names) [flag as trust risk, hypothesis].

## Benchmarks
NN/g contact and homepage guidelines [R09, R10]; MeasuringU restaurant study [R07]. No sourced guidance was found on WhatsApp click-to-chat or Google Business Profile behavior; ask the owner where traffic comes from.

## Gaps
Local SEO, WhatsApp-first conversion patterns in West Africa [C05, C06 excerpt only], reviews/UGC trust signals, booking widgets.
