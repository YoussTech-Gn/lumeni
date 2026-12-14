# copy_lint precision 2026-12-14

Corpus: `evals/copy/corpus` (Maree, a fictional wallet). 204 keys in `en`, `fr` and `ar`. Base locale `en`. Glossary: `evals/copy/corpus/glossary.json`.

French and Arabic were drafted with AI help and need native-speaker review.

Command: `node evals/copy/run.mjs`

## After the precision fixes

| Rule | Status | Findings | TP | FP | Precision |
|---|---|---:|---:|---:|---:|
| `copy:missing-key` | measured | 0 | 0 | 0 | n/a |
| `copy:untranslated` | candidate | 1 | 1 | 0 | 1.000 |
| `copy:placeholder-mismatch` | measured | 1 | 1 | 0 | 1.000 |
| `copy:plural-categories` | measured | 1 | 1 | 0 | 1.000 |
| `copy:concatenation` | candidate | 0 | 0 | 0 | n/a |
| `copy:ar-latin-punct` | measured | 1 | 1 | 0 | 1.000 |
| `copy:ar-mixed-digits` | measured | 0 | 0 | 0 | n/a |
| `copy:fr-nbsp` | measured | 2 | 2 | 0 | 1.000 |
| `copy:fr-register` | candidate | 1 | 1 | 0 | 1.000 |
| `copy:suspect-phrase` | candidate | 5 | 5 | 0 | 1.000 |
| `copy:error-no-action` | candidate | 4 | 4 | 0 | 1.000 |
| `copy:exclaim-error` | candidate | 3 | 3 | 0 | 1.000 |
| `copy:length-risk` | candidate | 2 | 2 | 0 | 1.000 |

No rule with findings is under 0.8 precision.
Rules with no findings on this corpus have precision n/a. They are not treated as 1.

## Before the precision fixes

Same corpus, measured before editing `copy_lint.mjs` and `copy_patterns.json` on 2026-12-14. Command:

```
node --input-type=module -e 'import { lint } from "./skills/lumeni/scripts/copy_lint.mjs"; const env = lint({ root: "evals/copy/corpus", glossary: "evals/copy/corpus/glossary.json" }); console.log(env.evidence.length)'
```

That run reported 116 findings. The four rules under 0.8 were:

| Rule | Status | Findings | TP | FP | Precision |
|---|---|---:|---:|---:|---:|
| `copy:length-risk` | candidate | 84 | 2 | 82 | 0.024 |
| `copy:suspect-phrase` | candidate | 7 | 5 | 2 | 0.714 |
| `copy:error-no-action` | candidate | 12 | 4 | 8 | 0.333 |
| `copy:fr-nbsp` | measured | 5 | 2 | 3 | 0.400 |

- `copy:length-risk` treated a normal 30% expansion as overflow. 82 of 84 hits were acceptable translations such as Phone / Téléphone and Save / Enregistrer. The two true positives were the Send buttons written as full sentences (46 and 55 characters). The rule now requires more than twice the base text and at least 32 characters. After: 2 findings, both true positives, precision 1.000.
- `copy:suspect-phrase` flagged `Unlock account` (account recovery, not a growth metaphor) and `Vous êtes` because the `iu` flag makes `\btes\b` match the end of `êtes`. The account phrase is excluded, and the tu/vous pattern is matched on accent-folded text so `tes` still matches a real tu form. After: 5 findings, precision 1.000.
- `copy:error-no-action` treated any key containing `err` as an error, so `transferReceived` and `referral` were flagged. Keys are now split on dots and camelCase. After: 4 findings, precision 1.000.
- `copy:fr-nbsp` flagged `14:30`, `08:00` and `https://`. A colon between digits or before `//` is skipped. Clause colons and exclamation marks are still flagged. After: 2 findings, precision 1.000.

Bench copy fixtures were not retuned. `copy:length-risk` still reports the long `sendButton` strings in `bench/fixtures/copy/bad`.
