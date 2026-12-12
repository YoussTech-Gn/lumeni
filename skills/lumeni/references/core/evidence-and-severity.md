# Evidence and severity

Load for every Audit and Ship-check, and in Build mode when you report a finding. These rules are unchanged from Lumeni 4.1 (`SKILL.md` §4 and §5); only their location moved. Script output follows them too: scripts emit `measured` facts and `candidate` leads with E-IDs, never severity.

## Record evidence

- Map entry, actions, decisions, responses, exits and recovery. Check the success, empty, loading, offline, error, permission and recovery states that matter for the task. Count steps only on the inspected path. Report a duration only with a measured interval, start/end definition and conditions.
- Walk unfamiliar tasks as the user: can they identify the goal, find the action, link it to the goal, see progress?
- Inspect hierarchy, typography, spacing, color and contrast, controls and states, consistency, motion, responsiveness, touch and keyboard behavior. Treat navigation depth, number of actions and grid scales as prompts and describe the concrete task cost. If a design token conflicts with an applicable accessibility requirement, record both and propose a compliant change.
- Keep an **evidence manifest**: E-ID, date, build/environment, role, device/viewport, route or artifact with line or timestamp, steps, expected and observed state, limits. For claims about duration or transitions use a sequence or timed observation; never substitute a transient frame for a completed screen. Keep loading, blank or cropped captures when they show the condition under review.
- Script entries already carry an E-ID (`P-`, `S-`, `C-`, `A-` prefixes), a `runId` and a `fingerprint`. Copy them into the manifest; add role, build and steps yourself.
- Attribute feelings, motives, abandonment and organizational causes only to evidence that supports them.

## Decide what is reportable

For each candidate separate **observation**, **interpretation** and **decision**.

- Label a directly supported claim **Observed** (cite E-IDs) and a reasoned consequence **Inferred**. If removing an assumption defeats the finding, list it under **Unverified** with no severity and the cheapest decisive next check.
- A script `measured` entry is an Observed implementation or DOM fact. A `candidate` entry is a lead: confirm it, dismiss it with a reason, or list it under Unverified.
- A finding needs: location, affected role and task, specific obstacle or applicable requirement, credible consequence. Group repeats with a common cause. Preserve cited strengths.
- **Severity** (separate from confidence): *Critical* blocks a key task or causes serious loss; *Major* imposes serious friction or a difficult workaround; *Minor* slows completion with an accessible workaround; *Polish* is a substantiated inconsistency with negligible task impact. State impact, recurrence or reach (or "unknown"), persistence and workarounds. Mark severity provisional for a single evaluator or an inferred consequence; repeated model passes are not independent human agreement.
- Never assign Critical without evidence that a key task is blocked.
- Judge privacy pressure, hidden costs and hard cancellation by observed behavior, with no automatic severity and no claim about intent.
- Prioritize by impact, urgency and dependencies, then effort (Small/Medium/Large with a basis, or Unknown). No unsupported dates or projections.
- Every fix gets an acceptance check that can fail: the actual contrast pair per affected state, a keyboard sequence ending in restored focus, comprehension of a revised label with target users, recovery after an interrupted sandbox transaction. For conversion claims name the event, denominator and baseline. Never claim a fix worked until checked.
- External claims: cite the [source registry](sources.md) entry (ID, section, status) only when writing a Full citation table or verifying a specific ID; do not load the registry by default. An excerpt supports only the part inspected; leave unsupported claims open.
- Comparisons: use [benchmark guidance](../benchmarks.md) when a named peer or decision warrants it. Compare like tasks, state audience differences. If a peer is inaccessible, record the limit; never describe it from memory.
- No reliable color or size values: report the visible risk or candidate value from code and ask for computed values in the affected state. No invented ratio or pass/fail.
