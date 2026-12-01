# audience-and-context.md

Consult relevant sections when the Understanding Card lists low-end devices, unknown connectivity, West Africa/Senegal, older users, children, or low literacy. Rule: what is true for US/UK users is **not** automatically true for Dakar. Every claim below carries its source and its scope; "Hypothesis" means a reasoned guess to test, not a fact.

## 1. How to use this file
1. Take the audience facts from the owner's answers first (question-bank.md section 0). 2. Use this file only to decide what to *check* and what to *ask*. 3. Label every audience-dependent finding Observed / Inferred / Assumption and name the evidence. 4. Never quote a statistic here as if it described the owner's actual users; their analytics override it.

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

## 3. Low-end Android, slow or expensive data, offline
Evidence for what to check (global guidance, not Senegal-specific):
- web.dev's performance-budget guidance uses a real-world baseline device and 3G speeds; its example budgets include interactive in under 5 seconds on that baseline and under 170 KB of critical-path resources [P16 partly]. Treat as a starting point, then measure against the owner's real devices.
- Test under emulated low bandwidth and high latency, not office Wi-Fi [P18].
- Core Web Vitals thresholds (good LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th percentile) [P15].
- Offline UX [P17]: tell users the app state and what they can still do; say when connection returns; show the real data cost of an action; make "save for offline" obvious; use skeleton layouts; do not block content on network requests; tell users what state their data is in; plain language; icons with labels.
- Hypotheses (unsourced, test): app size and install friction matter on low-storage phones; image weight dominates page weight; users may avoid large downloads for cost [P17 says users on data plans sometimes avoid downloading large files for fear of cost].
Checks: install size, first-load bytes, time to interactive on a throttled mid-range Android profile, image formats and lazy loading, retry/resume behavior, behavior on a failed or duplicated payment request, offline and flaky-network states, light/dark and sunlight legibility (contrast).

## 4. Mobile-money users and trust
- CGAP's 21 smartphone mobile-money principles (v1.0, 2016, built on research in Pakistan and other markets) are the most direct proven practice; see playbooks/fintech-payments-mobile-money.md [D01].
- Women's trust, Dakar and Lagos: a qualitative study with 9 trust attributes found security concerns can actively discourage adoption "particularly in Senegal"; some women don't store value and verify transactions themselves; many trust privacy but worry about how information shows on screen or is held by agents; women in Senegal trusted agents and customer lines to give sufficient technical support; disproportionate prices hurt trust. The study says its findings may not be representative [D07]. Hypothesis: a visible, immediate transaction confirmation and receipt supports trust. This is consistent with CGAP principle 14 [D01].
- Agents are central: GSMA counted 28 million registered agents globally in 2024 [D05]; CGAP principle 2 recommends in-app agent finding with GPS, addresses, phone numbers, and float status [D01].
- Wave's lessons are partly UX and partly price and distribution: its 1% P2P fee against a historical 6-10% range, a "user-friendly app" and marketing [D06]; a free QR card for users without smartphones [D08]. Do not credit design alone.

## 5. Literacy, language and low digital literacy
- CGAP (2010 blog by Jan Chipchase, [D03]): illiteracy has several kinds (textual, technical, financial, numerical); illiterate users are in some contexts "just like us only more so" (e.g., rushed or multitasking); icons and audio are commonly proposed but are no silver bullet: icons are another alphabet whose meanings must be tested; let users build on successful outcomes (a first transfer may be done with help from a literate relative or agent). Preferences are context specific: in Pakistan, low-income women preferred English LTR over Urdu RTL [D02]; a Senegalese audience needs its own test.
- Reduce text, use visual cues, make icons locally understandable and prototype-tested: in CGAP's Pakistan work flat single-color icons and an abstract "?" for help were less understood than multi-color, less abstract icons [D01 principle 7]. Hypothesis: re-test icons in Dakar.
- Voice/audio support, local-language prompts, and agent-assisted onboarding are plausible but **not sourced here** for Senegal; ask and test.
- Health information: use plain language; the NHS says many UK adults have low health literacy and that plain-language content and research with these users benefits everyone [G05]; this is UK evidence only.

## 6. Older users
NN/g (2013 article on data from 2012-13, dated): users 65+ were 43% slower on websites than users aged 21-55; use at least 12-point default fonts on sites aimed at seniors; let everyone enlarge text. Its own banner warns that language and ideas on aging have moved on and points to a newer article [R15]. Use these as prompts for contrast, text size, target size and error recovery checks, not as current numbers.

## 7. Children
NN/g's five design recommendations for kids' cognition: state the goal and how to achieve it; tailor instructions to understanding level; use existing mental models; reduce cognitive load and prevent errors; clear but not too prescriptive instructions [R16]. Children's privacy, consent and advertising law was **not researched** [L06]: flag "check locally with a lawyer" and never advise legal compliance.

## 8. Francophone context
Most Senegalese products are French-first (official language [C04]). Check: French accessibility (accents, line breaks, 30% text expansion from English [P12]), consistent form of address and register in finance/health (hypothesis: formal tone builds trust; test), date/number/currency format (FCFA; ask the owner which separators and symbols the audience expects, do not assume), and phone-number format.

## 9. Things not researched (ask or test; do not assert)
Orange Money, Free Money, Moov or M-Pesa design decisions [L03]; WhatsApp-first behavior and WhatsApp commerce patterns (excerpt-only figures, no behavior research) [C05, C06]; Wolofal vs Latin script reading preferences [L05]; local trust cues for marketplaces [L04]; local regulation [L06]; mobile data prices today.
