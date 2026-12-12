# Arabic copy

Load with [natural-copy.md](natural-copy.md) and [rtl-bidi.md](rtl-bidi.md) when Arabic copy is in scope. Statements marked *Judgment* are Lumeni defaults, not external standards.

## 1. Voice defaults

- Choose Modern Standard Arabic (MSA) or a specific dialect in the copy brief and hold it steady across every screen, error and notification (*Judgment*).
- Prefer direct active verbs ("أدخل"، "احفظ"، "أرسل") over wordy verbal-noun constructions (*Judgment*).
- Address the user respectfully and concisely without unnecessary formalities or marketing filler (*Judgment*).
- Check: manual:read one complete Arabic flow and verify consistent register (MSA or chosen dialect) and direct active verbs

## 2. Suspect patterns (candidates; *Judgment*)

These phrases are candidate flags, never automatic defects. Rewrite in context when flagged.

| Suspect pattern | Why it hurts | Natural alternative |
|---|---|---|
| "عذراً، حدث خطأ ما" (without next step) | Apologizes without explaining what happened or what to do [G01] | Name the cause and action ("تعذّر حفظ التغييرات. أعد المحاولة.") |
| "يرجى المحاولة لاحقاً" (without action) | Leaves the user waiting with no clear option | State the reason or next step ("انقطع الاتصال. أعد المحاولة أو احفظ مسودة.") |
| Calque "قم بـ" + verbal noun (e.g., "قم بإدخال") | Literal translation of English "perform/do"; stiff in Arabic | Use the direct imperative ("أدخل"، "اختر"، "أرسل") |
| Stacked passive "تمت عملية ... بنجاح" | Bureaucratic and redundant | State the outcome directly ("تم الحفظ"، "أُرسل المبلغ") |
| "بكل سهولة" | Marketing filler | Delete or describe the actual shortcut |
| "بسلاسة" | Calque of "seamlessly" | Describe concrete behavior ("يتزامن تلقائياً عند عودة الاتصال.") |
| "أطلق العنان" | Calque of "unleash / unlock" | Name what the user gets ("اطّلع على التقارير الشهرية") |
| "رحلتك" (as a metaphor for using an app) | Unnatural English calque ("your journey") | Name the actual task ("إعداد حسابك"، "إدارة فواتيرك") |
| Latin punctuation (`,`, `;`, `?`) in Arabic text | Wrong script punctuation [I08] | Use Arabic `،` (`U+060C`), `؛` (`U+061B`), `؟` (`U+061F`) |
| Mixed MSA and dialect inside one flow | Breaks coherence and trust | Keep one register across UI, errors and messages |

Check: copy_lint:copy:suspect-phrase, copy_lint:copy:ar-latin-punct, copy_lint:copy:error-no-action, copy_lint:copy:exclaim-error

## 3. Microcopy examples

> **Draft: needs native-speaker review.**

| Situation | Bad example | Good example |
|---|---|---|
| Save | «موافق» / «قم بحفظ التغييرات» | «حفظ التغييرات» |
| Delete | «هل أنت متأكد؟ اضغط موافق للمتابعة.» | «هل تريد حذف هذه الفاتورة؟ لا يمكن التراجع عن هذا الإجراء.» / الزر: «حذف الفاتورة» |
| Retry | «عذراً، حدث خطأ ما! يرجى المحاولة لاحقاً.» | «تعذّر تحميل العمليات. تحقّق من الاتصال وأعد المحاولة.» / الزر: «إعادة المحاولة» |
| Offline | «خطأ 503» | «أنت غير متصل بالإنترنت. تُعرض بيانات منذ 10 دقائق.» / الزر: «إعادة المحاولة» |
| Empty | «لا توجد بيانات» | «لا توجد فواتير بعد. أنشئ أول فاتورة لمتابعة مدفوعاتك.» / الزر: «إنشاء فاتورة» |
| Payment success | «تمت عملية الدفع بنجاح بكل سهولة!» | «أُرسل 5,000 FCFA إلى أميناتا ديالو. تم حفظ الإيصال.» |
| Payment failed | «عذراً، حدث خطأ ما في الدفع!» | «تعذّر إتمام الدفع: الرصيد غير كافٍ. اشحن حسابك أو أدخل مبلغاً أقل.» |

Check: copy_lint:copy:suspect-phrase, copy_lint:copy:error-no-action, copy_lint:copy:exclaim-error, manual:review microcopy table items against the live UI

## 4. Formatting

- **Plurals (CLDR `ar`):** Six cardinal categories — `zero`, `one`, `two`, `few` (3–10), `many` (11–99) and `other` (100–102, decimals) [I05]. Use ICU MessageFormat with all six categories; never concatenate nouns and numbers.
  Check: copy_lint:copy:plural-categories, copy_lint:copy:concatenation
- **Punctuation:** Use Arabic comma `،` (`U+060C`), semicolon `؛` (`U+061B`) and question mark `؟` (`U+061F`) [I08].
  Check: copy_lint:copy:ar-latin-punct
- **Digits:** Ask which numeral set the audience reads (European `0–9` in North-West Africa vs. Arabic-Indic `٠–٩` in Eastern Arab regions [I03]). Never mix digit systems on one screen (*Judgment*).
  Check: copy_lint:copy:ar-mixed-digits
- **BiDi isolation:** Isolate interpolated Latin names, phone numbers, IBANs, order IDs and currency codes with `<bdi>`, `dir="auto"` or Unicode isolates `U+2066`–`U+2069` [I04]. See [rtl-bidi.md](rtl-bidi.md).
  Check: manual:inspect interpolated numbers, codes and Latin names in rendered RTL sentences
- **Dates and currency (`XOF` / `FCFA`):** Format dates via CLDR/`Intl` [P12]. Confirm with the owner whether Arabic screens show `5,000 FCFA`, `5,000 فرنك` or `5,000 XOF` and isolate the LTR currency code when needed (*Judgment*).
  Check: manual:confirm `FCFA`/`XOF` display and numeral convention with the owner

## 5. Native review checklist

- No `قم بـ` calques, stacked passives or marketing metaphors ("رحلتك"، "أطلق العنان").
  Check: copy_lint:copy:suspect-phrase
- Arabic punctuation (`،` `؛` `؟`) and one consistent numeral system across every screen [I03, I08].
  Check: copy_lint:copy:ar-latin-punct, copy_lint:copy:ar-mixed-digits
- All six CLDR plural forms (`zero`, `one`, `two`, `few`, `many`, `other`) present and grammatically checked [I05].
  Check: copy_lint:copy:plural-categories
- No `letter-spacing` on Arabic text and no vertical glyph clipping on target devices [P12].
  Check: static_audit:web:arabic-letterspacing, manual:inspect Arabic screens on device for clean joining and line height
- Finance, health and legal strings are reviewed by a native Arabic speaker before release [P12].
  Check: manual:confirm native-speaker sign-off for high-stakes copy

