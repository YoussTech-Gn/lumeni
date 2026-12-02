# audience-and-context.md

Consult the relevant sections when the Understanding Card lists low-end devices, unknown connectivity, older users, children or low literacy. For a specific market, load its pack from [contexts/](contexts/) when one exists (today: [West Africa / Senegal](contexts/west-africa-senegal.md)). Rule: what is true for US/UK users is **not** automatically true for the owner's market. Every claim below carries its source and scope; "Hypothesis" means a reasoned guess to test, not a fact.

## 1. How to use this file
1. Take the audience facts from the owner's answers first (question-bank.md section 0). 2. Use this file only to decide what to *check* and what to *ask*. 3. Label every audience-dependent finding Observed / Inferred / Assumption and name the evidence. 4. Never quote a statistic here as if it described the owner's actual users; their analytics override it.

## 3. Low-end Android, slow or expensive data, offline
Evidence for what to check (global guidance, not Senegal-specific):
- web.dev's performance-budget guidance uses a real-world baseline device and 3G speeds; its example budgets include interactive in under 5 seconds on that baseline and under 170 KB of critical-path resources [P16 partly]. Treat as a starting point, then measure against the owner's real devices.
- Test under emulated low bandwidth and high latency, not office Wi-Fi [P18].
- Core Web Vitals thresholds (good LCP 2.5 s, INP 200 ms, CLS 0.1 at the 75th percentile) [P15].
- Offline UX [P17]: tell users the app state and what they can still do; say when connection returns; show the real data cost of an action; make "save for offline" obvious; use skeleton layouts; do not block content on network requests; tell users what state their data is in; plain language; icons with labels.
- Hypotheses (unsourced, test): app size and install friction matter on low-storage phones; image weight dominates page weight; users may avoid large downloads for cost [P17 says users on data plans sometimes avoid downloading large files for fear of cost].
Checks: install size, first-load bytes, time to interactive on a throttled mid-range Android profile, image formats and lazy loading, retry/resume behavior, behavior on a failed or duplicated payment request, offline and flaky-network states, light/dark and sunlight legibility (contrast).


## 4. Literacy, language and low digital literacy
- CGAP (2010 blog by Jan Chipchase, [D03]): illiteracy has several kinds (textual, technical, financial, numerical); illiterate users are in some contexts "just like us only more so" (e.g., rushed or multitasking); icons and audio are commonly proposed but are no silver bullet: icons are another alphabet whose meanings must be tested; let users build on successful outcomes (a first transfer may be done with help from a literate relative or agent). Preferences are context specific: in Pakistan, low-income women preferred English LTR over Urdu RTL [D02]; the owner's audience needs its own test.
- Reduce text, use visual cues, make icons locally understandable and prototype-tested: in CGAP's Pakistan work flat single-color icons and an abstract "?" for help were less understood than multi-color, less abstract icons [D01 principle 7]. Hypothesis: re-test icons with the owner's audience.
- Voice/audio support, local-language prompts, and agent-assisted onboarding are plausible but **not sourced here** for the owner's market; ask and test.
- Health information: use plain language; the NHS says many UK adults have low health literacy and that plain-language content and research with these users benefits everyone [G05]; this is UK evidence only.


## 5. Older users
NN/g (2013 article on data from 2012-13, dated): users 65+ were 43% slower on websites than users aged 21-55; use at least 12-point default fonts on sites aimed at seniors; let everyone enlarge text. Its own banner warns that language and ideas on aging have moved on and points to a newer article [R15]. Use these as prompts for contrast, text size, target size and error recovery checks, not as current numbers.


## 6. Children
NN/g's five design recommendations for kids' cognition: state the goal and how to achieve it; tailor instructions to understanding level; use existing mental models; reduce cognitive load and prevent errors; clear but not too prescriptive instructions [R16]. Children's privacy, consent and advertising law was **not researched** [L06]: flag "check locally with a lawyer" and never advise legal compliance.


## 7. Market-specific context
Market facts (language reach, mobile-money structure, agent networks, trust research) live in context packs, never here. A pack must cite a source for every claim and list what was not researched. To add a market, copy the structure of [contexts/west-africa-senegal.md](contexts/west-africa-senegal.md).
