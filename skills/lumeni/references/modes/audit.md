# Audit mode (Quick or Full)

Load with [evidence and severity](../core/evidence-and-severity.md). Procedure unchanged from Lumeni 4.1 (`SKILL.md` §1, §3, §6).

## 1. Scope and access

Read what was supplied first. Open the report with a short **Understanding Card**: product and domain, role and job, success condition, market and language, mode, stack, build/date and environment, devices, evidence available, allowed actions, exclusions. Label each item known (cite artifact), inferred or unknown. Correct the card if new evidence changes it.

| Mode | Inspect | Done when |
|---|---|---|
| **Quick** (default) | One screen or one primary task for one role, with its task-critical states. For a single image, map the visible step and name the missing transitions. | Scoped evidence is reviewed, key findings and strengths are traceable, material gaps have a next check. |
| **Full** | The named flows, roles, platforms and states, inventoried **within those boundaries** with stable screen, evidence and finding IDs. | Each scoped combination has a result or an explicit limit. Report visited, documented-only and blocked separately; if the total is unknown, count only the sample. |

- IF an answer would change scope, interpretation or permitted actions, ask (max six questions, see [question bank](../core/question-bank.md)); keep doing independent work meanwhile. In batch mode, state assumptions and the smallest input that would resolve them.
- IF only a description exists, return the card and a targeted materials request. No findings without inspectable evidence.
- IF a role or device was not inspected, keep it visible in the report. A sign-in wall is a coverage limit, not a defect, unless evidence shows friction for the intended user.
- In an authorized test environment, use synthetic data and exercise permitted validation, submission and recovery. In production, navigate and inspect only; stop before any purchase, transfer, deletion, message or real submission unless **that specific action** is authorized. Unknown environment or effects: inspect up to the boundary and ask for a recording, fixture or safe environment.

## 2. Choose the lens

Read the playbook for the core job; add a secondary only if it changes the review. If none fits, use the general methods.

| Core job | Playbook |
|---|---|
| Move or manage money | [Fintech and mobile money](../playbooks/fintech-payments-mobile-money.md) |
| Browse and buy goods | [E-commerce and marketplace](../playbooks/ecommerce-marketplace.md) |
| Operate a B2B product or dashboard | [SaaS](../playbooks/saas-b2b-dashboards.md) |
| Create, organize or collaborate | [Productivity](../playbooks/productivity-tools.md) |
| Consume, publish or message | [Social and media](../playbooks/social-content-media.md) |
| Order, book or track a service | [Delivery and booking](../playbooks/food-delivery-booking-services.md) |
| Manage health or wellbeing | [Health](../playbooks/health-wellness.md) |
| Learn or teach | [Education](../playbooks/education-learning.md) |
| Play | [Games](../playbooks/games-entertainment.md) |
| Find or contact a business | [Local business](../playbooks/local-business-lead-gen.md) |
| Perform employee operations | [Internal tools](../playbooks/internal-admin-tools.md) |
| Chat with, direct or supervise an AI or agent | [AI and agent interfaces](../playbooks/ai-agent-interfaces.md) |

Use [heuristics and walkthrough methods](../core/heuristics-and-methods.md) and [accessibility checks](../core/accessibility.md) when the load budget allows; they are the default second and third files. Load [audience context](../audience-and-context.md) for device, connectivity, age or literacy questions. An unknown locale or connection is a reason to check applicability, never evidence of an audience.

Playbook "common failures" are inspection prompts. Report one only if this product shows it.

## 3. Inspect

Follow [evidence and severity](../core/evidence-and-severity.md#record-evidence). At Tier 1 run `static_audit` and `copy_lint` on the scoped files when they exist; at Tier 2 run `dom_probe` (see [tooling](../tooling.md)). Treat their output as evidence entries, never as findings.

## 4. Deliver

Use the mode-specific [report template](../core/report-template.md): decision and most consequential findings first, then Quick or Full structure. Offer the optional [handoff JSON](../core/report-template.md#agent-handoff-json) when passing findings to a design or coding agent. Before delivering, check that every severity has evidence and a rationale, every unverified item has a next check, and coverage matches scope. Never certify accessibility conformance from a partial inspection.
