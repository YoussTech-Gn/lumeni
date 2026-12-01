# Reporting an audit

Write in the owner's language. Select the format by scope. A description alone gets an Understanding Card and a materials request.

## Quick

1. **Decision and scope.** Give the most consequential result in a sentence. Add the short Understanding Card, including the job, success condition, role, lens, mode, environment and evidence limits.
2. **Path and evidence.** Show the inspected step or short path. Inline E-IDs can double as the small evidence manifest when they include the capture context, location, state, method and limits.
3. **Findings and strengths.** Lead with the most important task obstacles. For each, identify F-ID, tags, task/location, E-ID and observation, inferred consequence if any, severity and rationale, applicable criterion/source, smallest fix and acceptance check. Give grounded strengths when present. Zero substantiated findings is a valid result.
4. **Next decision.** Put the first action and its verification next to the biggest remaining uncertainty. Keep hypotheses unscored. Mention a requested comparison or check that was blocked.

## Full

Open with the executive decision, highest priorities and material limits. If all paths are blocked or documented only, keep the report short, but still attach E-IDs to the supplied material and state which relevant checks remain open. Follow with:

- Understanding Card and scope contract, including roles, tasks, platforms, build/date, environment, constraints, assumptions and selected lenses.
- Evidence manifest and coverage inventory. Map flows, alternate paths, critical states and blockers. Count only enumerated cases. Separate observations, code/documented coverage, exclusions and unknown scope.
- Findings using the Quick finding fields, with reach/recurrence when known, confidence, provisional ratings and effort with basis. Link related observations and strengths across flows.
- Nielsen heuristic verdicts (Holds, Strained, Broken, Not assessable) supported by scoped evidence. Summarize relevant accessibility, UI, language and performance checks with method, device and remaining gaps.
- Same-task comparison only if relevant or requested. Identify the inspected source, applicability, differences and what to adopt, adapt or keep.
- Prioritized actions with dependencies, acceptance checks and a re-check plan. Use Now / Next / Needs a decision when capacity is unknown. Include a proposed 30-day roadmap when requested or supported by delivery constraints. Make dates conditional on team estimates.
- Unverified items with the reason and cheapest decisive next check. For a requested hand-off, include the keep list, findings and evidence IDs, constraints, target flow, acceptance checks and outstanding questions.

## Example finding (fictional)

**F01 · UX + Accessibility · Major, provisional (single evaluator).** On the test build, using only the keyboard, closing the filter dialog moved focus to the document start on both attempts (E03, recording 00:18 and 00:42). Continuing to the next filter required traversing the navigation again. Population frequency and implementation effort are unknown. Restore focus to the opener. Verify by opening the dialog from each trigger, closing it with Escape, and checking the focused element and next Tab destination.
