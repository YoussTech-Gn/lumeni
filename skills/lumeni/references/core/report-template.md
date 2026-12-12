# Report formats

Write in the owner's language. Select the format by mode and scope. A description alone gets an Understanding Card and a materials request.

## Build report

At most 15 lines, after the code is written and self-verified (see [Build mode](../modes/build.md)).

1. **Built.** Screen or component, stack, locales and directions, states implemented.
2. **Guardrails applied.** Rule IDs (`LUM-…`), with any rule deliberately not applied and why.
3. **Scripts run.** Tool, scope, counts of `measured` and `candidate` entries, `runId`. Say which tools were unavailable (exit `3`).
4. **Open candidates.** Each with its E-ID and your judgment: fixed, dismissed with a reason, or left open.
5. **Not verified.** Devices, screen readers, real network, native-speaker review of copy, anything else not exercised.

Never write "accessible", "RTL-ready" or "production-ready".

## Ship-check

For a diff or PR (see [Ship-check mode](../modes/ship-check.md)).

1. **Verdict.** One of *Block*, *Fix before merge*, *OK with notes*, with one sentence of reason.
2. **Scope.** Base and head, changed files reviewed, tools run with `runId`s, what was not run.
3. **Findings on changed lines.** Per finding: rule ID, `file:line`, E-ID, **Observed** or **Inferred**, severity with rationale, smallest fix, check. A finding outside the changed lines appears only when a changed line causes it; state that evidence.
4. **Diff against the last audit**, when a previous handoff or evidence file exists: fixed (re-checked), still failing, new, not re-checked.

Never assign Critical without evidence that a key task is blocked.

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
  "schema_version": "2.0",
  "product": "string",
  "tier_used": "0 | 1 | 2",
  "mode": "Build | Ship-check | Quick | Full",
  "stack": "nextjs | expo | rn | web | native-other | unknown",
  "locales": ["ar", "fr", "en"],
  "runIds": ["runId of every script run used as evidence"],
  "scope": "route, task or flow audited",
  "limits": ["what was not inspected"],
  "evidence": [{ "id": "E01", "location": "screenshot name, file:line, selector or timestamp", "captured": "YYYY-MM-DD", "viewport": "e.g. 412x915", "state": "e.g. initial render" }],
  "findings": [
    {
      "id": "F01",
      "ruleId": "optional, e.g. rn:modal-no-request-close",
      "guardrail": "optional, e.g. LUM-A11Y-01",
      "fingerprint": "optional, copied from the script entry",
      "status": "measured | candidate | judgment",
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

Version 1.0 files (no `stack`, `locales`, `runIds`, `ruleId`, `guardrail`, `fingerprint`, `status`) stay valid; `lumeni_diff` reads both.

Re-audit loop: after the redesign, re-run the acceptance checks and, at Tier 2, the probe on the new build. Report which findings passed, failed or could not be re-checked.
