# Context pack: West Africa / Senegal

Load when the Understanding Card names Senegal, francophone West Africa or a Wolof-speaking audience. This is context for deciding what to *check* and *ask*, not a design rule. The owner's analytics and users override every figure here. Sources: IDs in [sources.md](../sources.md). This is an optional regional pack; the generic modules do not depend on it.

## 2. Senegal market snapshot (context, not a design rule)
| Fact | Value | Source | Scope/caveat |
|---|---|---|---|
| Population (Jan 2025) | 18.7 million; median age 19.6; 50.3% urban | [C01] read | modelled by DataReportal |
| Internet users | 11.3 million, 60.6% penetration | [C01] | |
| Cellular connections | 22.7 million = 121% of population (includes voice/SMS-only, multiple SIMs) | [C01] | not unique people |
| Social media user identities | 5.01 million = 26.8% of population | [C01] | |
| Data affordability | Across Africa, 1 GB averaged 7.12% of monthly salary | [C02] partly | **2019 data, dated**; prices may have changed. Ask the owner. |
| Mobile-money accounts held | share of holders with 2+ accounts rose from 49% (2022) to 54% (2023) | [D06] | people multi-home; switching cost is low |
| Official language | French only; Wolof and others are national languages | [C04] | |
| Wolof reach | at least 90% speak or understand it; French about one third | [C03] read | academic article estimate, not a census |
| WhatsApp reach | **No reliable figure.** Two excerpts exist with different bases and conflicting values | [C05], [C06] excerpt only | Do not cite a percentage. Ask the owner for analytics. |


## 2. Mobile-money users and trust
- CGAP's 21 smartphone mobile-money principles (v1.0, 2016, built on research in Pakistan and other markets) are the most direct proven practice; see ../playbooks/fintech-payments-mobile-money.md [D01].
- Women's trust, Dakar and Lagos: a qualitative study with 9 trust attributes found security concerns can actively discourage adoption "particularly in Senegal"; some women don't store value and verify transactions themselves; many trust privacy but worry about how information shows on screen or is held by agents; women in Senegal trusted agents and customer lines to give sufficient technical support; disproportionate prices hurt trust. The study says its findings may not be representative [D07]. Hypothesis: a visible, immediate transaction confirmation and receipt supports trust. This is consistent with CGAP principle 14 [D01].
- Agents are central: GSMA counted 28 million registered agents globally in 2024 [D05]; CGAP principle 2 recommends in-app agent finding with GPS, addresses, phone numbers, and float status [D01].
- Wave's lessons are partly UX and partly price and distribution: its 1% P2P fee against a historical 6-10% range, a "user-friendly app" and marketing [D06]; a free QR card for users without smartphones [D08]. Do not credit design alone.


## 3. Language and script
- French is the sole official language; Wolof and others are national languages [C04]. One academic article says Wolof is spoken or understood by at least 90% and French by about one third (an estimate, not a census figure) [C03].
- Whether the audience reads Wolof in Latin or Arabic script (Wolofal) is **not sourced**: ask [L05].
- CGAP found low-income Pakistani women preferred an LTR English interface to Urdu RTL [D02]. One study in one country; do not generalize to Dakar. Test with the actual audience, offer a language switch and remember it.
- Mixed Arabic/French/Wolof products: see [../rtl-and-localization.md](../rtl-and-localization.md) for direction, mirroring and numerals.

## 4. Francophone context
Most Senegalese products are French-first (official language [C04]). Check: French accessibility (accents, line breaks, 30% text expansion from English [P12]), consistent form of address and register in finance/health (hypothesis: formal tone builds trust; test), date/number/currency format (FCFA; ask the owner which separators and symbols the audience expects, do not assume), and phone-number format.


## 5. Things not researched (ask or test; do not assert)
Orange Money, Free Money, Moov or M-Pesa design decisions [L03]; WhatsApp-first behavior and WhatsApp commerce patterns (excerpt-only figures, no behavior research) [C05, C06]; Wolofal vs Latin script reading preferences [L05]; local trust cues for marketplaces [L04]; local regulation [L06]; mobile data prices today.
