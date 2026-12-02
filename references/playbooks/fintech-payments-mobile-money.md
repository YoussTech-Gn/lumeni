# Playbook: fintech, payments, mobile money
Load when the app moves, stores or shows money (wallets, transfers, bill pay, lending, savings, merchant payments). Source IDs: sources.md.

## Lens weights (judgment, not measured)
UX: **trust and error prevention (high)**, transaction clarity (high), onboarding/KYC friction (high), agent/cash-out access (high where agents exist), recovery and support (high), efficiency for repeat tasks (medium), delight (low).
UI: **legibility of amounts and recipient (high)**, status and feedback colors/icons (high), consistency of components (medium), brand expression (low-medium), motion (low).
Use the audience and language modules when distribution, device access, scripts or trust change the scoped task. Apply the relevant accessibility checks.

## Proven practice: CGAP's 21 principles (v1.0, 2016, smartphone mobile money) [D01]
Titles verbatim: 1 Allow users to explore before using; 2 Help users find agents; 3 Simplify application registration; 4 Flatten menu hierarchy; 5 Focus menu choices on actions; 6 Reduce text and use visual cues; 7 Design icons relevant to local users; 8 Use simple and familiar menu terms; 9 Build on users' familiarity with smartphones; 10 Customize transaction choices; 11 Auto-fill from the address book + transaction history; 12 Auto-check to minimize human error; 13 Display information in digestible chunks; 14 Reassure with transaction confirmations; 15 Leave a clear trail of transaction histories; 16 Provide instructions when needed; 17 Handle errors by providing next-step solutions; 18 Customize and simplify keyboards; 19 Auto-calculate fees during transactions; 20 Provide full transaction details on one screen to finalize transactions; 21 Make account balance easy to see and hide.
Select the principles that apply to the scoped journey. In Full, a coverage table may help: cite evidence for Met / Partly / Not met, distinguish N/A from unseen, and use the skill's separate severity rules for findings. The 2016 guidance addresses migration from feature phones and USSD hierarchies. Its Wave Money examples come from Myanmar. Check icon and terminology comprehension with the actual local audience.

## Additional sourced lessons
- Icons: in Pakistan research, multi-color less-abstract icons beat flat single-color ones, and a "?" was often not read as help; "X" was understood as cancel but not as close [D01], [D02].
- Contextual help: a voice-based assistant greeting by name and suggesting a next step on first login (e.g., find an agent) was part of the Pakistan design for women who wanted to transact at home [D02]. One project; treat as a hypothesis.
- Trust: see contexts/west-africa-senegal.md section 2 [D07]. Show confirmations and receipts; show what appears on screen (balance visible vs hideable, principle 21) [D01].
- Price and distribution are part of the "UX" of mobile money: Wave's 1% P2P fee vs a historical 6-10%, QR cards for non-smartphone users, and agent network [D06], [D08]. Do not attribute outcomes to interface alone.
- Account sharing: users hold multiple accounts (54% with 2+ in Senegal, 2023; see contexts/west-africa-senegal.md) so competitive comparison happens inside one phone [D06].
- Payments on Apple platforms: make Apple Pay primary when credentials exist; do not hide or disable the button; use the official mark only to signal acceptance [P06].
- Forms: validate after submit, with an error summary and plain-language messages that say how to fix [G01], [G02].
- Dark patterns (hidden fees, fake urgency, hard cancellation): report only what you observed; the FTC staff report illustrates these patterns [L01 partly].

## Common failures to check (each needs evidence)
Amount/recipient confirmation missing or buried; fee shown only after confirm; success state ambiguous (pending vs done); duplicate-submit risk on slow networks; no receipt or reference; error shows code not next step; balance cannot be hidden; no agent/support entry on failure; unlocalized terms; icon-only actions; PIN entry hard on small screens; session timeouts losing in-progress transfers; support unreachable.

## Benchmarks
Standards: CGAP principles [D01]; HIG Apple Pay [P06]. Peers (ask owner which): Wave, Orange Money, other local wallets: open and compare live; no design write-ups were found [L03].

## Gaps
No source for USSD best practice, agent-app UX, QR payment UX, or biometric/PIN patterns beyond CGAP. Regulation and KYC rules not researched [L06].
