# French copy

Load with [natural-copy.md](natural-copy.md) when French copy is in scope. Statements marked *Judgment* are Lumeni defaults, not external standards.

## 1. Voice defaults

- Choose `vous` or `tu` in the copy brief and never mix them in one product. Default to `vous` for finance, health and government (*Judgment*; test with users).
- Clear, direct sentences in active voice; avoid bureaucratic phrasing when plain verbs work (*Judgment*).
- Sentence case for headings and buttons (only the first word and proper nouns capitalized, following standard French convention; *Judgment*).
- Check: copy_lint:copy:fr-register, manual:read one full French flow and verify consistent register (`vous` or `tu`) and sentence case

## 2. Suspect patterns (candidates; *Judgment*)

These phrases are candidate flags, never automatic defects. Rewrite in context when flagged.

| Suspect pattern | Why it hurts | Natural alternative |
|---|---|---|
| "Oups" | Trivializes errors, especially in payment or health flows | State the issue plainly ("Le paiement n'a pas abouti.") |
| "Une erreur s'est produite" (without next step) | Leaves the user with no recovery path [G01] | Name the problem and action ("Impossible d'enregistrer. Réessayez.") |
| "Veuillez réessayer ultérieurement" (without action) | Vague and overly stiff | State the cause or option ("Connexion perdue. Réessayez ou enregistrez le brouillon.") |
| "N'hésitez pas à" | Verbal filler in UI | Use a direct verb ("Contactez l'assistance") |
| "Découvrez" (as default heading) | Marketing cliché used as filler | Name the content ("Vos dépenses du mois") |
| "Libérez" | Hype calque ("Unlock/Unleash") | Name what the user gains ("Accédez aux rapports mensuels") |
| "sans effort" | Empty marketing filler | Describe the concrete shortcut or automation |
| "en toute simplicité" | Filler phrase | Delete or state the concrete step |
| "Cliquez ici" | Meaningless link text out of context | Name the destination ("Voir le reçu") |
| English calques ("Votre voyage commence", "Débloquez") | Unnatural literal translations | Use idiomatic French ("Commencez la configuration", "Activez cette option") |
| Mixing `tu` and `vous` in one product | Breaks trust and coherence | Hold one form of address across UI, errors and notifications |

Check: copy_lint:copy:suspect-phrase, copy_lint:copy:fr-register, copy_lint:copy:error-no-action, copy_lint:copy:exclaim-error

## 3. Microcopy examples

> **Draft: needs native-speaker review.**

| Situation | Bad example | Good example |
|---|---|---|
| Save | « Valider » | « Enregistrer les modifications » |
| Delete | « Êtes-vous sûr ? Cliquez sur OK. » | « Supprimer cette facture ? Cette action est irréversible. » / bouton : « Supprimer la facture » |
| Retry | « Oups ! Une erreur s'est produite. Veuillez réessayer ultérieurement. » | « Impossible de charger les opérations. Vérifiez votre connexion et réessayez. » / bouton : « Réessayer » |
| Offline | « Erreur réseau 503 » | « Vous êtes hors ligne. Données affichées d'il y a 10 minutes. » / bouton : « Réessayer » |
| Empty | « Aucune donnée » | « Aucune facture pour le moment. Créez votre première facture pour suivre vos paiements. » / bouton : « Créer une facture » |
| Payment success | « Votre voyage de paiement s'est déroulé en toute simplicité ! » | « 5 000 FCFA envoyés à Aminata Diallo. Reçu enregistré. » |
| Payment failed | « Oups ! Le paiement a échoué ! » | « Paiement refusé : solde insuffisant. Rechargez votre compte ou saisissez un montant inférieur. » |

Check: copy_lint:copy:suspect-phrase, copy_lint:copy:error-no-action, copy_lint:copy:exclaim-error, manual:review microcopy table items against the live UI

## 4. Formatting

- **Plurals (CLDR `fr`):** Three cardinal categories in recent CLDR — `one` (`0` and `1`), `many` (exact millions / compact `1e6` forms, e.g. `1 000 000 de jours`), and `other` (`2+` and most decimals) [I05]. Verify against the CLDR version your i18n library bundles; never concatenate singular/plural suffixes.
  Check: copy_lint:copy:plural-categories, copy_lint:copy:concatenation
- **Punctuation spacing:** Use narrow no-break space (`U+202F`) or no-break space (`U+00A0`) before `;`, `:`, `!`, `?` and inside `« »` [I07].
  Check: copy_lint:copy:fr-nbsp
- **Numbers and dates:** CLDR `fr` uses narrow no-break space (`U+202F`) as the thousands separator [I06] and a comma for decimals (`1 250,50`). Format dates as day–month–year via `Intl` [P12].
  Check: copy_lint:copy:fr-nbsp, manual:verify dates and numbers use `Intl` with `fr` locale
- **Currency (`XOF` / `FCFA`):** Confirm with the owner whether French screens show `5 000 FCFA` or `5 000 F CFA` (with a no-break space before the symbol) and keep one format everywhere (*Judgment*).
  Check: manual:confirm `FCFA`/`XOF` display convention with the owner

## 5. Native review checklist

- `vous` vs. `tu` is consistent across buttons, tooltips, errors, emails and SMS.
  Check: copy_lint:copy:fr-register, manual:spot-check notifications and emails alongside UI strings
- No literal English calques ("Votre voyage", "Débloquez", "Cliquez ici").
  Check: copy_lint:copy:suspect-phrase
- Non-breaking spaces are present before `; : ! ?` and inside `« »`, and French accents/diacritics render cleanly in the chosen font [I07, P12].
  Check: copy_lint:copy:fr-nbsp, manual:inspect accented capitals (`É`, `À`, `Ç`, `Œ`) on target devices
- Text expansion (often ~30% longer than English [P12]) does not clip buttons or tabs.
  Check: copy_lint:copy:length-risk, probe:overflow
- Finance, health and legal strings are reviewed by a native French speaker before release [P12].
  Check: manual:confirm native-speaker sign-off for high-stakes copy

