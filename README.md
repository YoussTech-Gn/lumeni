# UX and UI audit skill · v4

**Find what gets in the user's way, with evidence for every finding.**

UX Audit is a portable Markdown skill for reviewing an existing web or mobile product. Give your AI agent a screen, a flow, a recording, source code or an authorized test session. It uses published research and product-specific playbooks to explain the obstacle, recommend a change and define how to check it. Reports follow the owner's language.

## Ask your agent to install it

Copy this message into an agent with repository access and permission to write files:

> Download https://github.com/YoussTech-Gn/ux-audit into my workspace. Read AGENT.md and follow its installation instructions for this environment. Tell me where you placed the skill and check that its report template opens.

## Install it yourself

1. Choose **Code → Download ZIP** on GitHub and extract the folder, or clone it:
   
   ```sh
   git clone https://github.com/YoussTech-Gn/ux-audit.git
   ```
2. Keep `SKILL.md` and the entire `references/` directory together. If your agent supports skill folders, copy the package into its documented skills location. Otherwise, keep it in your project and point the agent to [SKILL.md](SKILL.md).
3. In a chat that only accepts attachments, supply the skill, report template and the reference files for the review. Persistent installation depends on the host. Browser access, image inspection and file access depend on the tools you give it.

**First audit:** “Use UX Audit to review how a customer finds the total price on this mobile product page. Here is the screenshot. Give me the most important finding and how to verify it.”

[Agent installation guide](AGENT.md) · [Audit instructions](SKILL.md) · [Report template](references/report-template.md)

## Choose an audit scope

For example, ask “Review checkout on mobile from these three screenshots” or “Run a full audit of creating and cancelling bookings for a receptionist in our staging app.”

| Mode | What you receive |
|---|---|
| Quick (default) | One requested screen or task, the evidence, the most important obstacles and strengths, and the next check. |
| Full | Coverage across the named tasks, roles, devices and critical states, traceable findings, priorities and a re-check plan. |

A description alone produces a scope card and a request for the smallest useful artifact. Questions are limited to missing information that changes the work. Estimates and timeframes depend on available evidence and team constraints. A redesign hand-off can be requested for any design agent, including Provenia.

The [report template](references/report-template.md) defines both outputs. The [source registry](references/sources.md) records how much of each source was inspected. The entry point links the 11 product playbooks and specialist references. Maintainers can run the [behavioral evaluation cases](evals/cases.md) after changing instructions.

## Example Understanding Card (EXAMPLE ONLY: a fictional app used to test the skill; not a real product or real findings)
Input: "KaaySend is a mobile app that lets people in Dakar send money to family, buy airtime and pay bills. Customers can cash in/out at street agents. Screens: language picker (French/Wolof), phone-number login, home, send money, history, agent map."

| Field | Content |
|---|---|
| App type | Fintech / mobile money (primary); local services (secondary: agent map) **Inferred** from the description |
| Domain | Person-to-person transfers, airtime, bills, cash in/out through agents **Known** (description) |
| Audience | Dakar consumers; skill level, age, literacy **Unknown** |
| Platforms | Mobile app; OS **Unknown**; devices and connectivity **Unknown** |
| Primary jobs | Send money; buy airtime; pay a bill; find an agent **Known**; success moment: recipient confirmed paid **Inferred** |
| Business model | Fees? Interchange? **Unknown** |
| Markets / language | Senegal; French and Wolof UI **Known**; Wolof script (Latin vs Arabic script) **Unknown**; RTL need **Unknown** |
| Constraints | Regulator/KYC, brand rules **Unknown** |
| Evidence | Text description only, so access mode = **Description-only**; no findings report possible yet |
| Unknowns that change the audit | Operator and fees; share of low-end Android and feature-phone users; whether users also use WhatsApp for sending money info; KYC level; scripts used; available access (APK, screenshots, test account) |

With only this description, request the smallest artifact showing a transfer, such as a sanitized recording from recipient selection to confirmation. If it arrives, use the fintech lens and relevant localization and audience checks. Device mix, script and KYC remain open until an answer changes a decision.
