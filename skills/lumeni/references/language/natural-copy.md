# Natural copy across languages

Load whenever copy is in scope or the product ships a non-English locale, together with the matching locale file ([copy-ar.md](copy-ar.md), [copy-fr.md](copy-fr.md) or [copy-en.md](copy-en.md)). Every rule below carries a `Check:` line using IDs from `docs/CONTRACTS.md`. Statements marked *Judgment* are Lumeni defaults, not external standards.

## 1. Cross-language copy rules

1. **Write per language from a copy brief; do not translate line by line.** Maintain a shared brief covering audience, register, product voice, glossary and forbidden terms, and author each locale to that brief (*Judgment*).
   Check: copy_lint:copy:missing-key, copy_lint:copy:untranslated, manual:verify each locale file follows a shared copy brief and glossary rather than literal string-by-string translation

2. **Decide register once per locale and hold it steady.**
   - Arabic: choose Modern Standard Arabic (MSA) or a named dialect and record it in the brief.
   - French: choose `vous` or `tu` (default `vous` for finance, health and government; *Judgment*, test with users).
   - English: plain, second person (*Judgment*).
   Check: copy_lint:copy:fr-register, manual:read one end-to-end flow per locale and flag any shift in register or form of address

3. **Buttons name the outcome.** Use a specific verb or verb plus object ("Send 5,000 FCFA", "Envoyer", "إرسال المبلغ") instead of generic "Submit", "Valider" or "موافق" when a concrete action exists (*Judgment*).
   Check: manual:list primary and dialog action labels on the screen and confirm each names the concrete outcome

4. **Errors state what happened, why if known, and what to do next.** Write in the user's terms, never show a raw error code alone, and never blame the user [G01, G02].
   Check: copy_lint:copy:error-no-action, manual:trigger validation and network errors and verify each gives the cause and next step in plain language

5. **Empty states explain what belongs here and offer the first action.** Tell the user what they will see once data exists and give a direct starting action [R19].
   Check: manual:inspect each empty view and confirm it states what will appear there and offers a clear first action

6. **Remove filler and marketing inflation from UI copy.** Avoid robotic or hype phrasing (see the per-language suspect lists in [copy-ar.md](copy-ar.md), [copy-fr.md](copy-fr.md) and [copy-en.md](copy-en.md)). Never use exclamation marks in error messages (*Judgment*).
   Check: copy_lint:copy:suspect-phrase, copy_lint:copy:exclaim-error

7. **Never assemble sentences by string concatenation.** Use ICU MessageFormat with named arguments and keep placeholders aligned across locales. Plurals must cover every CLDR cardinal category required by the language [I05]:
   - Arabic (`ar`): `zero`, `one`, `two`, `few`, `many`, `other`.
   - French (`fr`): `one`, `many`, `other` in recent CLDR (where `one` covers `0` and `1`, and `many` covers exact millions/compact `1e6` forms; verify against the CLDR version your i18n library bundles).
   - English (`en`): `one`, `other`.
   Check: copy_lint:copy:concatenation, copy_lint:copy:placeholder-mismatch, copy_lint:copy:plural-categories, static_audit:rn:hardcoded-string

8. **Design for text length and expansion.** Some languages expand 30% or even double [P12]. Never put UI copy inside fixed-width buttons; allow containers to grow in height; truncate only when the full text stays reachable via tooltip or accessibility label (*Judgment*).
   Check: copy_lint:copy:length-risk, probe:overflow, manual:render the longest shipped locale at mobile width and enlarged text size to verify no clipping

9. **Require native-speaker review before shipping finance, health or legal copy.** Never ship unreviewed machine translation in high-stakes flows; mark unreviewed strings as a release risk [P12].
   Check: manual:confirm a native speaker reviewed all finance, health and legal strings before release

10. **Treat suspect-phrase lists as candidates, never automatic defects.** A hit from `copy_lint:copy:suspect-phrase` is a prompt to rewrite in context, never a hard failure by itself (*Judgment*).
    Check: copy_lint:copy:suspect-phrase, manual:review each candidate hit in its screen context before rewriting or dismissing

## 2. Localization beyond translation

Moved from [rtl-bidi.md](rtl-bidi.md) [P12]:

- **Expansion and flexible layout:** Expect translated text to expand or shrink (30% or up to double); design for the longest translation, leave buffer around buttons and tabs, and let components grow vertically [P12].
  Check: copy_lint:copy:length-risk, probe:overflow
- **Localization vs. internationalization:** Localization adapts content, imagery, voice and features; internationalization handles formats (date, time, phone, currency, measurement). Use CLDR-backed APIs (such as `Intl`) for automatic formatting rather than hand-rolled formatters [P12].
  Check: manual:verify dates, numbers and currencies come from locale-aware CLDR/Intl formatters rather than hardcoded patterns
- **Icons and emoji:** Neither icons nor emoji are culturally neutral; test with a local user or in-market team, and do not replace words with strings of emoji [P12].
  Check: manual:review custom icons and emoji with a native reviewer and replace ambiguous emoji sequences with text labels
- **Fonts and glyph coverage:** When a chosen font lacks a script, OS fallback rendering varies; verify glyph coverage for every shipped script and diacritic (Arabic joining, French accents) to avoid missing-glyph ("tofu") boxes [P12].
  Check: manual:render sample strings for every shipped locale on target devices and check for missing glyphs or broken diacritics
- **Density and visual preferences:** Information density and visual style expectations vary by region; test with users rather than assuming [P12].
  Check: manual:test localized screens with a small group of target users before locking dense layouts
- **Real-user and native testing:** Test localized mocks and builds with a small group of real users and a native-speaker functional tester [P12].
  Check: manual:run a native-speaker walkthrough of the core flows before release

## 3. Locale files and direction

- Arabic copy rules and microcopy: [copy-ar.md](copy-ar.md).
- French copy rules and microcopy: [copy-fr.md](copy-fr.md).
- English copy rules and microcopy: [copy-en.md](copy-en.md).
- RTL layout, BiDi isolates, Arabic punctuation and French typography: [rtl-bidi.md](rtl-bidi.md).

