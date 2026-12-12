# RTL, BiDi and localization

Load whenever the Understanding Card lists Arabic, Hebrew, Persian, Urdu, a mixed-language audience (French/Arabic/Wolof), or unknown markets. For cross-language copy rules and text expansion, load [natural-copy.md](natural-copy.md).

## 1. Mirroring rules [P11 Material 3, P04 Apple HIG]
- Mirror layout order, alignment and reading flow (starts top right). Standard system components usually adapt automatically; check custom ones [P04, P11].
  Check: manual:switch the app to an RTL locale and verify reading flow starts top right across custom components
- Mirror directional icons (back, forward, send, leading/trailing text-field icons, swipe-reveal actions, predictive back) [P11].
  Check: static_audit:rn:directional-icon, manual:inspect back, forward, send and chevron icons in RTL mode
- Do not mirror: media controls (always LTR); clock icons, circular refresh/progress that turns clockwise; the email address order (username then domain); charts and graphs keep LTR in Persian/Urdu per Material [P11].
  Check: manual:verify media controls, clocks, clockwise spinners and email addresses stay unmirrored in RTL
- Linear progress fills from the right in most RTL languages; Hebrew stays LTR [P11].
  Check: manual:verify linear progress direction for the shipped RTL locale
- Do not flip photos or logos by default; mirror only images with directional meaning (*Judgment*; Apple's sample keeps a placeholder image unflipped [P04]).
  Check: manual:confirm brand logos and non-directional photos are not mirrored in RTL

## 2. Text alignment and direction
- RTL text is right-aligned and flows right-to-left; applying LTR directionality to RTL content can scramble word order. Alignment and directionality must both be right [P11].
  Check: manual:verify RTL blocks have both RTL base direction and start/right alignment
- Align a paragraph (three or more lines) to its own language, not to the UI context; short one- or two-line blocks follow the UI direction [P04].
  Check: manual:check multi-line mixed-language paragraphs for per-paragraph alignment
- Use consistent alignment for all items in a list [P04].
  Check: manual:inspect lists containing mixed-script items for uniform start alignment
- Common failure zones: text entry, cursor position, punctuation, phone numbers, URLs [P11].
  Check: manual:type mixed RTL/LTR text, phone numbers and URLs into form inputs and verify cursor movement and punctuation placement

## 3. Markup, BiDi isolates and code checks [I01, I02, I04]
- Set `dir="rtl"` (and `lang`) on the `html` element when the page is RTL; use `dir` on inner elements only when the base direction must change. Do not set base direction with CSS [I01].
  Check: static_audit:nextjs:html-lang-dir, manual:inspect root html lang and dir attributes in RTL mode
- Use logical properties and values (start/end) for margins, padding and alignment; flag physical left/right in styles [I01]. On React Native, pair `I18nManager.forceRTL` with an app reload when switching direction.
  Check: static_audit:web:physical-css, static_audit:web:tailwind-physical, static_audit:rn:physical-style, static_audit:rn:force-rtl-no-reload, probe:physical-css, probe:physical-offset
- Isolate opposite-direction inline runs: use HTML `<bdi>` or `dir="auto"` on form fields and runtime text, and consider `dirname` to send direction to the server [I01, I02]. In plain strings (attributes, JSON copy, mobile strings), wrap interpolated names, codes, phone numbers and amounts in Unicode isolates — `LRI` (`U+2066`, LEFT-TO-RIGHT ISOLATE), `RLI` (`U+2067`, RIGHT-TO-LEFT ISOLATE), or `FSI` (`U+2068`, FIRST-STRONG ISOLATE) closed with `PDI` (`U+2069`, POP DIRECTIONAL ISOLATE) [I04]. Prefer isolates over embedding marks (`LRE` `U+202A` / `RLE` `U+202B` … `PDF` `U+202C`) to prevent spillover into adjacent numbers or punctuation [I04].
  Check: manual:inspect interpolated names, codes, phone numbers and amounts inside RTL strings for `<bdi>`, `dir="auto"` or `U+2066`–`U+2069` isolates
- Render phone numbers, IBANs, order IDs and amounts with a currency code LTR inside RTL sentences [P11, I04].
  Check: manual:render RTL screens with phone numbers, IBANs, order IDs and currency amounts and verify LTR order without scrambled prefixes or signs
- Code-only grep ideas: hardcoded visible strings in components, physical `left/right` CSS, string concatenation that builds sentences, images containing text.
  Check: static_audit:rn:hardcoded-string, copy_lint:copy:concatenation

## 4. Localization beyond translation
Moved to [natural-copy.md §2](natural-copy.md#2-localization-beyond-translation) (expansion, CLDR formatting, culturally tested icons, font coverage and native testing [P12]).

## 5. Arabic, Arabic-script and French typography specifics [I03 partly, I06, I07, I08]
- **Numerals:** Arabic-Indic digits (`٠–٩`), Eastern Arabic-Indic (`۰–۹`) and European digits (`0–9`) coexist; W3C notes digits and formatting differ vastly between Western Arab regions (North-West Africa) and Eastern regions. Ask which digits the audience reads; do not assume [I03]. Never mix digit systems within one screen (*Judgment*).
  Check: copy_lint:copy:ar-mixed-digits, manual:confirm the chosen digit system with the owner and check rendered screens for consistency
- **Arabic punctuation:** Use Arabic comma `،` (`U+060C`), Arabic semicolon `؛` (`U+061B`) and Arabic question mark `؟` (`U+061F`) in Arabic text [I08]. Latin `,`, `;` or `?` between Arabic words is a candidate defect.
  Check: copy_lint:copy:ar-latin-punct
- **Letter-spacing and justification:** Never apply CSS `letter-spacing` to Arabic text; it breaks letter joining (*Judgment*, `LUM-TYPE-02`). W3C alreq notes Arabic fonts offer justification opportunities beyond word spacing (ligatures, joining styles) and good Arabic justification takes sophisticated handling [I03 partly]. *Judgment*, not sourced: avoid forced justified text in UI copy unless tested on real devices.
  Check: static_audit:web:arabic-letterspacing, manual:inspect Arabic headings and body text on device for unbroken joining and clean line endings
- **Line height and clipping:** Verify Arabic glyph ascenders, descenders and diacritics do not clip on target devices (*Judgment*, no source).
  Check: manual:inspect Arabic UI strings on target devices for vertical clipping
- **Mixed Arabic/Latin lines:** Check punctuation placement, parentheses, numbers and brand names inside RTL sentences [I04].
  Check: manual:test mixed Arabic and Latin strings (product names, parentheses, amounts) in rendered RTL views
- **French typography (mixed French/Arabic/LTR products):** Use narrow no-break space (`U+202F`) or no-break space (`U+00A0`) before `;`, `:`, `!`, `?` and inside `« »` [I07]; CLDR `fr` uses narrow no-break space (`U+202F`) as the thousands grouping separator [I06] and a comma as the decimal separator.
  Check: copy_lint:copy:fr-nbsp

## 6. Mixed-language markets
- Ask which languages and scripts the audience reads, and in which order of preference. Do not infer script or language from country alone.
  Check: manual:confirm target languages and scripts with the owner before building or auditing
- Preferences are context-specific: CGAP found low-income Pakistani women preferred an LTR English interface to Urdu RTL because English matched the aspirational nature of the smartphone [D02]. One study in one country; do not generalize.
- Audit checks: language switch visibility and persistence, mixed-language content on one screen, consistent terminology across languages (glossary), localized error messages, SMS/WhatsApp notification language, support language.
  Check: manual:switch languages, reload the app and verify persistence plus localized errors and notifications
- Do not machine-translate UI strings unreviewed for finance, health or legal screens; mark as a risk and ask for a native review [P12].
  Check: manual:confirm native-speaker sign-off on high-stakes flows
- For market-specific facts (for example Senegal), load the matching pack in [contexts/](../contexts/).

