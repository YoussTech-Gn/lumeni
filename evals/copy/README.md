# Copy precision

`node evals/copy/run.mjs` runs `copy_lint` on the Maree corpus and writes `evals/results/copy-precision-YYYY-MM-DD.md`.

Labels are in `labels.json`. A finding is keyed by `ruleId`, the locale file and the message key, not by fingerprint. `tp` means the copy should change. `fp` means the copy is acceptable; the reason says why.

French and Arabic in `corpus/locales/` were drafted with AI help and need native-speaker review. See `corpus/README.md`.
