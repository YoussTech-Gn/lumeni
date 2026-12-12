# Playbook: food, delivery, booking and on-demand services
Load for restaurant sites/apps, grocery and meal delivery, travel/accommodation/tour booking, appointments, rides, home services.

## Lens weights (judgment)
UX: **start-order/booking flow clarity (high)**, price transparency including fees (high), location/time selection (high), status tracking and recovery (high), cancellation and refund clarity (high), payment methods fit (high), repeat ordering (medium).
UI: menu/listing scannability (high), imagery and price hierarchy (high), state feedback (high), map/time controls legibility (medium-high).

## Sourced practice (US/Western studies; flag on application to the owner's market)
- Restaurants (MeasuringU, Dec 2018, 480 participants, six US chains): the top reason to visit was ordering food (69%), then viewing the menu (51%) and finding a store (23%); main problems: starting an order, finding a location, selecting menu items; sites must support both flows (menu first then location, and location then menu) [R07].
- Food delivery services (MeasuringU, 2021, 220 US participants): trust scores were generally lower than usability scores; the study's key-driver items included knowing the total charge including delivery fees and no hidden fees; 90% agreed it was easy to pay online [R20]. Use as a checklist of attributes to verify, not as local data.
- Baymard runs a food delivery and takeout research program; findings are paywalled, so none are quoted [R06 partly].
- Travel/tours (Baymard): show price in results, because users complained when they had to open each listing to find price; "basic" tour information users look for should be visible; filters are specific beyond general ecommerce [R05 partly].
- Menus and navigation: familiar labels, visible location, expected positions [R08].
- Account: let guests order; ask for an account after the order [P05, R01 (US)].
- Offline/flaky: give a durable order status and avoid duplicate submission on retry [P17] (hypothesis for duplication; test).
- Fees and dark patterns: verify fee display step by step (drip pricing risk). Compare the observed sequence with the FTC fee example in Appendix B [L01 partly].

## Common failures
Order cart empties when location is chosen (MeasuringU observed this on one site) [R07]; fees appear late; no ETA or live status; cannot change address after ordering; cancellation rules buried; time slots not in local time zone; unclear payment on delivery option (hypothesis for local market, ask); search ignores local spellings or languages; courier contact not available when something goes wrong.

## Benchmarks
Peers: owner-chosen. Documented: MeasuringU studies [R07, R20], Baymard travel [R05].

## Gaps
West African delivery/booking behavior, courier app UX, ride-hailing, appointment-booking studies not researched.
