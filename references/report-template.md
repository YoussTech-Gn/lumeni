# Reporting an audit

Write in the owner's language. Select the format by scope. A description alone gets an Understanding Card and a materials request.

## Quick

Aim for one screen of reading (about 400 words for one screen or task). Action first, rigor kept short.

1. **Decision and scope.** One sentence with the most consequential result, then a one-line card: job, role, mode, tier used, environment, main limit.
2. **Evidence.** Inline E-IDs with date, device or viewport, location and state. The E-IDs are the manifest; no separate table in Quick.
3. **Findings.** Most important first. Per finding: F-ID, tags, location, E-ID, **Observed** line, **Inferred** line if any, severity (provisional when single evaluator) with one-line rationale, smallest fix, acceptance check. Add criterion or source ID only when it changes the decision. Give cited strengths. Zero substantiated findings is a valid result.
4. **Next decision.** The first action with its check, beside the biggest remaining uncertainty. Hypotheses stay unscored. Name any blocked comparison or check.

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

## Agent handoff JSON

Optional. Emit `lumeni-handoff.json` only when the owner asks, or when the findings go to a design or coding agent (for example [Provenia](https://github.com/YoussTech-Gn/Provenia)). Do not show raw JSON to a non-technical owner unless requested. Include only findings with evidence; leave Unverified items out or put them in `unverified`.

```json
{
  "schema_version": "1.0",
  "product": "string",
  "tier_used": "0 | 1 | 2",
  "mode": "Quick | Full",
  "scope": "route, task or flow audited",
  "limits": ["what was not inspected"],
  "evidence": [{ "id": "E01", "location": "screenshot name, file:line, selector or timestamp", "captured": "YYYY-MM-DD", "viewport": "e.g. 412x915", "state": "e.g. initial render" }],
  "findings": [
    {
      "id": "F01",
      "severity": "Critical | Major | Minor | Polish",
      "provisional": true,
      "basis": "Observed | Inferred",
      "tags": ["UX", "UI", "Accessibility", "RTL"],
      "location": "selector, file:line or screen name",
      "evidence_ids": ["E01"],
      "measured": "e.g. contrast 3.1:1 for #929292 on #FFFFFF, or null",
      "criterion": "e.g. WCAG 2.2 SC 1.4.3, or null",
      "smallest_fix": "one change",
      "acceptance_check": "a check that could fail"
    }
  ],
  "keep": ["strengths to preserve"],
  "unverified": [{ "item": "string", "next_check": "string" }]
}
```

Re-audit loop: after the redesign, re-run the acceptance checks and, at Tier 2, the probe on the new build. Report which findings passed, failed or could not be re-checked.
