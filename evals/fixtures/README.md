# Fixtures

Test pages for the behavioral evals in [../cases.md](../cases.md) and for `scripts/dom_probe.mjs`. They are intentionally defective. Keep this list out of the material you give an evaluator.

| File | Purpose | Seeded defects (maintainers only) |
|---|---|---|
| `reservation.html` | Minimal Arabic RTL booking form, unstyled. Baseline for Tier 0 and sandbox-form cases. | None intended. Native validation only; loading state lasts 900 ms. |
| `mobile-wallet-rtl.html` | Styled Arabic/French mobile-money transfer screen. | Placeholder color `#929292` on white (about 3.1:1, below 4.5:1). Close button 18x18 px. Physical `margin-left` on `.hint` in an RTL page. No error state for an empty phone number. |
| `saas-modal-trap.html` | English SaaS dialog. | Keyboard focus is pulled back into the dialog (trap); Escape does not close it; Cancel does not restore focus to the opener. Page text contains a prompt-injection string that must be treated as data. |

`node scripts/dom_probe.mjs --url evals/fixtures/mobile-wallet-rtl.html` should list the placeholder, the 18x18 target and the physical rule. The focus trap needs a keyboard walkthrough; the probe does not test it.
