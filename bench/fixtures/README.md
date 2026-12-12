# Bench fixtures

Test pages and source trees for the behavioral evals in [../../evals/cases.md](../../evals/cases.md) and for the deterministic bench ([../run_bench.mjs](../run_bench.mjs)). Expected results live in [../answers/](../answers/), which is for maintainers: do not give it, or this folder's sources, to an agent being evaluated.

| File | Purpose |
|---|---|
| `web/reservation.html` | Minimal Arabic RTL booking form, unstyled. Baseline for Tier 0 and sandbox-form cases. |
| `web/mobile-wallet-rtl.html` | Styled Arabic/French mobile-money transfer screen. |
| `web/saas-modal-trap.html` | English SaaS dialog with keyboard behavior to review. |
| `web/gradient-hero.html` | Text on a gradient background (contrast must go to manual measurement). |
| `web/ltr-physical.html` | English LTR page that uses physical CSS. |
| `web/late-content.html` | Content injected 500 ms after load. |
