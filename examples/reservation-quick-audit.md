# Example: Quick audit of the booking fixture (Tier 1, source only)

*Written by following SKILL.md on [bench/fixtures/web/reservation.html](../bench/fixtures/web/reservation.html). Source was read; the page was not run, so nothing below is a runtime observation. Language of the audit follows the owner; this example is in English.*

**Decision.** The booking step is clear and well-labelled, but after a confirmed booking the form is immediately usable again, which invites a duplicate submit. Fix that first.

**Card.** Job: book a seat. Role: customer. Mode: Quick, one step. Tier: 1 (static code). Environment: local fixture. Limits: no keyboard, screen-reader or timing check; Arabic-Indic digit input unverified.

**Evidence.** E01 `reservation.html:13-15` label and input. E02 `:16` button. E03 `:21-30` submit handler.

**F01 · UX · Major, provisional (single evaluator, inferred consequence).**
- *Observed (E03):* on submit the button is disabled, the status says "جارٍ الحفظ", and after 900 ms the status says "تم تأكيد الحجز" and the button is re-enabled. Nothing records that this seat was booked.
- *Inferred:* the user can press the button again and book the same seat twice; the handler has no booked state. Impact depends on what the real backend does.
- *Fix:* keep the button disabled after success or turn it into a "view booking" action; show the seat number in the confirmation.
- *Check:* in a sandbox, submit seat 12, then try to submit again. Pass if no second request is sent or the second is rejected with a clear message.

**F02 · UX · Minor, provisional.**
- *Observed (E01):* the only guidance for the seat field is its label; `required` and `inputmode="numeric"` are set, with no format or range hint and no custom error text.
- *Inferred:* a wrong seat number is detected only by the native browser message or by the server.
- *Fix:* state the valid range under the label and associate an error message with the field.
- *Check:* submit an empty and an out-of-range value and confirm the message names the problem and the fix.

**Strengths.** `lang="ar" dir="rtl"`, a programmatic label (E01), an isolated Latin reference in `<bdi>` and a `role="status"` live region (E03) are all present.

**Next decision.** Run F01's sandbox check first. Still open: keyboard focus after the button is disabled, screen-reader announcement, and which digits the audience types.
