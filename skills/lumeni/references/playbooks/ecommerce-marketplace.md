# Playbook: e-commerce and marketplace
Load for stores, catalogs, carts, checkout, marketplaces (multi-seller), and social commerce.

## Lens weights (judgment)
UX: **checkout friction and trust (high)**, product discovery and filtering (high), clarity of price/delivery/returns (high), account/guest policy (high), post-purchase tracking (medium).
UI: product imagery and scannability (high), price/CTA hierarchy (high), consistency and states (medium), motion (low).
Marketplace adds: seller trust signals, listing quality, dispute handling (weights: high, see gaps).

## Sourced practice
- Guest checkout: Baymard found 24% of US internet shoppers abandoned at least one cart in a quarter solely because of forced account creation; and 47% of benchmarked sites that allow guest checkout don't make it prominent [R01]. Apple's guidance for commerce apps: wait until after purchase before asking people to create an account [P05]. 
- Fields: the average US checkout flow in 2024 was 5.1 steps and 11.3 fields, and 17% had abandoned due to complexity; Baymard says field count matters more than step count [R02]. Source is US/Western benchmarks.
- Required/optional marking: **sources conflict**. Baymard recommends marking both required and optional fields [R03]; GOV.UK says add "(optional)" to optional labels and never use asterisks for mandatory ones [G03]. Report as a judgment call: pick one convention, apply it everywhere, and test.
- Ask once, only what you need: [G03].
- Validation: after submit, with an error summary and focus moved to it [G01]; error text names the problem and the fix [G02].
- Wallet payment: wallet button primary when available [P06].
- Homepage: treat as front page with an editor deciding priority [R10 partly].
- Browsing long lists: infinite scroll reduces interruptions but risks lost footer access, an "illusion of completeness" and poor orientation; a Load More button is a compromise [R11].
- Contact: keep phone and email visible; do not replace with only a form or chat [R09 partly; B2B research, US].
- Dark patterns (fake countdowns, preselected add-ons, hidden costs): flag only what you see; see the FTC staff report for examples [L01 partly].

## Common failures
Forced registration before value; surprise shipping/fees late in the flow; no delivery estimate; no clear return/refund policy; filter/sort missing or hidden; out-of-stock not shown until cart; variants (size/color) unclear; coupon field distracting; payment methods mismatched to market (cash on delivery, mobile money) [hypothesis]; slow image-heavy pages on low-end phones (see audience-and-context.md); no order confirmation by the channel users prefer (SMS/WhatsApp?) [ask]; errors wipe the form.

## Benchmarks
Standards: Baymard (US) for checkout, HIG/Material for platform. Peers: ask owner. Marketplace-specific UX research not researched [L04].

## Gaps
Marketplace seller-onboarding, rating systems and dispute UX; West African payment/delivery behavior; WhatsApp commerce. Say "unresearched" instead of asserting.
