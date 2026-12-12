# English copy

Load with [natural-copy.md](natural-copy.md) when English copy is in scope. Statements marked *Judgment* are Lumeni defaults, not external standards.

## 1. Voice defaults

- Plain, direct, second person ("you", "your") (*Judgment*).
- Active voice and short sentences; lead with the user's action or outcome [G01, G02].
- Sentence case for buttons, headings and labels unless the product's copy brief sets another rule (*Judgment*).
- Check: manual:read one complete English flow and confirm plain second-person phrasing and consistent casing

## 2. Suspect patterns (candidates; *Judgment*)

These phrases are candidate flags, never automatic defects. Rewrite in context when flagged.

| Suspect pattern | Why it hurts | Natural alternative |
|---|---|---|
| "Oops" | Trivializes failures, especially in finance or health | State what happened plainly ("Payment did not go through.") |
| "Something went wrong" (without next step) | Leaves the user stuck with no action [G01] | Name the issue and action ("We could not save your changes. Try again.") |
| "Please try again later" (without reason or action) | Vague and unhelpful | Give a cause or concrete option ("Network timed out. Retry now or save a draft.") |
| "seamless" / "seamlessly" | Marketing filler with no concrete meaning | Describe the actual behavior ("Syncs automatically when you reconnect.") |
| "effortless" / "effortlessly" | Empty hype | State the step count or time saved |
| "unlock" | Overused growth cliché | Name what the user gets ("Access monthly reports") |
| "elevate" | Abstract buzzword | State the concrete improvement |
| "empower" | Corporate filler | Describe what the user can do ("Track daily sales") |
| "supercharge" | Inflated hype | State the measurable benefit |
| "your journey" | Metaphor filler for routine software tasks | Name the workflow ("Your setup", "Your account") |
| "delve" | Robotic AI tell | Use "check", "review" or "explore" |
| "In today's fast-paced world" | Generic essay padding | Delete and open with the user's task |

Check: copy_lint:copy:suspect-phrase, copy_lint:copy:error-no-action, copy_lint:copy:exclaim-error

## 3. Microcopy examples

| Situation | Bad example | Good example |
|---|---|---|
| Save | "Submit" | "Save changes" |
| Delete | "Are you sure? Click OK to proceed." | "Delete this invoice? You cannot undo this." / button: "Delete invoice" |
| Retry | "Oops! Something went wrong. Please try again later." | "Could not load transactions. Check your connection and try again." / button: "Try again" |
| Offline | "Error 503" | "You are offline. Showing data from 10 minutes ago." / button: "Retry" |
| Empty | "No data" | "No invoices yet. Create your first invoice to track payments." / button: "Create invoice" |
| Payment success | "Your seamless payment journey is complete!" | "5,000 FCFA sent to Aminata Diallo. Receipt saved." |
| Payment failed | "Oops! Transaction failed!" | "Payment failed: insufficient balance. Top up your wallet or enter a smaller amount." |

Check: copy_lint:copy:suspect-phrase, copy_lint:copy:error-no-action, copy_lint:copy:exclaim-error, manual:review buttons, errors and empty states against the table

## 4. Formatting

- **Plurals (CLDR `en`):** Two cardinal categories — `one` (`1`) and `other` (`0`, `2+`, decimals) [I05]. Use ICU MessageFormat, never `"item(s)"` or string concatenation.
  Check: copy_lint:copy:plural-categories, copy_lint:copy:concatenation
- **Dates and numbers:** Format with CLDR/`Intl` for the target region (`en-US` vs. `en-GB` differ in day/month order) [P12]. Use commas for thousands and a period for decimals in standard English locales (e.g., `1,250.50`).
  Check: manual:verify date and number formatting uses `Intl` with the product's target English locale
- **Currency (`XOF` / `FCFA`):** Confirm with the owner whether English screens display `5,000 FCFA`, `FCFA 5,000` or `XOF 5,000` and apply one rule across the product (*Judgment*).
  Check: manual:confirm currency symbol placement and code with the owner and check all monetary screens for consistency

## 5. Native review checklist

- No generic "Submit" or "OK" where a specific verb fits.
  Check: manual:audit primary and dialog buttons across the flow
- Every error states what happened and what to do next without blame or exclamation marks.
  Check: copy_lint:copy:error-no-action, copy_lint:copy:exclaim-error
- Terminology matches the product glossary across web, mobile and notifications.
  Check: manual:cross-check key nouns and actions against the copy brief glossary
- Finance, health and legal copy has explicit human review before shipping [P12].
  Check: manual:confirm human review sign-off for high-stakes copy

