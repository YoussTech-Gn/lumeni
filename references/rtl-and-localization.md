# rtl-and-localization.md

Load whenever the Understanding Card lists Arabic, Hebrew, Persian, Urdu, a mixed-language audience (French/Arabic/Wolof), or unknown markets. For a single-language LTR product, use section 4 when formatting or expansion affects the scoped task.

## 1. Mirroring rules [P11 Material 3, P04 Apple HIG]
- Mirror layout order, alignment and reading flow (starts top right). Standard system components usually adapt automatically; check custom ones [P04, P11].
- Mirror directional icons (back, forward, send, leading/trailing text-field icons, swipe-reveal actions, predictive back) [P11].
- Do not mirror: media controls (always LTR); clock icons, circular refresh/progress that turns clockwise; the email address order (username then domain); charts and graphs keep LTR in Persian/Urdu per Material [P11].
- Linear progress fills from the right in most RTL languages; Hebrew stays LTR [P11].
- Do not flip photos or logos by default; mirror only images with directional meaning (judgment; Apple's sample keeps a placeholder image unflipped [P04]).

## 2. Text alignment and direction
- RTL text is right-aligned and flows right-to-left; applying LTR directionality to RTL content can scramble word order. Alignment and directionality must both be right [P11].
- Align a paragraph (three or more lines) to its own language, not to the UI context; short one- or two-line blocks follow the UI direction [P04].
- Use consistent alignment for all items in a list [P04].
- Common failure zones: text entry, cursor position, punctuation, phone numbers, URLs [P11].

## 3. Markup and code checks (web) [I01]
- Set `dir="rtl"` (and `lang`) on the `html` element when the page is RTL; use `dir` on inner elements only when the base direction must change. Do not set base direction with CSS.
- Use logical properties and values (start/end) for margins, padding, alignment; flag physical left/right in styles.
- Use `dir="auto"` on form fields and inserted run-time text; consider the `dirname` attribute to send direction to the server [I01]. For inline fragments of opposite direction (names, codes) isolate them; see [I02] (excerpt only).
- Code-only grep ideas: hardcoded visible strings in components, physical `left/right` CSS, string concatenation that builds sentences, images containing text.

## 4. Localization beyond translation [P12]
- Expect text to expand or shrink; some languages expand 30% or even double; design for the longest translation, leave buffer around buttons and tabs, let components grow in height.
- Localization adapts content, imagery, voice, features; internationalization supports formats (time, date, phone, currency, measurement). Use CLDR for automatic formatting.
- Icons and emoji are not culturally neutral: test with a local user or in-market team; do not replace words with strings of emoji.
- Fonts: if the chosen font lacks a script, rendering varies by OS; verify glyph coverage for every script and diacritic you ship ("tofu" boxes).
- Information density and visual style preferences vary by region; test rather than assume.
- Test localized mocks with a small group of real users and a native-speaker functional tester.

## 5. Arabic and Arabic-script specifics [I03 partly]
- Numerals: Arabic-Indic digits (٠-٩), Eastern Arabic-Indic (۰-۹) and European digits (0-9) coexist; W3C notes the digits and their formatting differ vastly between Western Arab regions (North-West Africa) and Eastern regions. Ask which digits the audience reads; do not assume [I03].
- Justification: W3C alreq notes that fonts may offer justification opportunities beyond word spacing (ligatures, joining styles) and that good Arabic justification takes sophisticated handling [I03 partly]. Judgment, not sourced: avoid forced justified text in UI copy unless you have tested it on real devices.
- Line height and clipping of Arabic glyphs: check visually on target devices (judgment, no source).
- Mixed Arabic/Latin lines: check punctuation placement, parentheses, numbers and brand names inside RTL sentences.

## 6. Mixed-language markets (e.g., Senegal)
- French is the sole official language of Senegal; Wolof and other languages are national languages [C04]. One academic article says Wolof is spoken and understood by at least 90% and French by about one third (an estimate, not a census figure) [C03]. Whether your audience reads Wolof in Latin or Arabic (Wolofal) script is **not sourced**: ask [L05].
- CGAP found low-income Pakistani women preferred an LTR English interface to Urdu RTL because English matched the aspirational nature of the smartphone [D02]. This is one study in one country; do not generalize to Dakar. Ask users; offer a language switch and remember it.
- Audit checks: language switch visibility, mixed-language content on one screen, consistent terminology across languages (glossary), error messages localized, SMS/WhatsApp notification language, support language.
- Do not machine-translate UI strings unreviewed for finance, health or legal screens; mark as a risk and ask for a native review.
