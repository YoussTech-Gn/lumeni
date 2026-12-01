# Playbook: internal and admin tools
Load for back-offices, CRMs, operations consoles, intranets, support tools, and employee-facing software.

## Lens weights (judgment)
UX: **task throughput and error prevention (high)**, safety of irreversible actions (high), information density and scanning (high), training/learnability (medium-high), permissions clarity (high), audit trail and traceability (high), delight (low).
UI: dense but legible tables/forms (high), consistent patterns and shortcuts (high), clear status/priority coding (high), accessibility for daily use (medium-high), brand (low).

## Sourced practice
- Intranets: NN/g's 4th edition intranet research (57 intranets over 18 years, 285+ employees) emphasizes task-oriented navigation, a single search field to meet high search expectations, enhanced content practices and standardized design elements [R13 partly].
- Economics: NN/g estimated that productivity gains from an intranet usability redesign would be about 8x the cost for a company with 1,000 employees, 20x with 10,000 and 50x with 100,000 (estimates, from their own survey data) [R14 partly]. Use as a prompt for sizing impact, not as a promise.
- Complex apps: the eight NN/g guidelines apply directly (embed cues for efficient methods, flexible pathways, track actions, reduce clutter without removing capability) [M06].
- Data display: positions/lengths for quantities, color for categories [M07]; tables and charts accessible [P10].
- Forms and errors: validate after submit with a summary; messages say how to fix; ask once [G01]-[G03].
- Error prevention first: slips vs mistakes, constraints, defaults, confirmation for high-cost errors, undo [M01].
- Empty states and first use [R19].
- Accessibility is often legally required for employers (check locally; not researched) [L06]; run accessibility.md.

## Common failures
Destructive bulk actions with no preview or undo; no audit log; inconsistent filters between modules; jargon from internal org structure; no keyboard support in data-entry-heavy screens (hypothesis); duplicate data entry across systems (WCAG 3.3.7 principle) [W01]; permission errors with no path to resolution; slow tables without pagination or virtualization; training done by tribal knowledge.

## Benchmarks
NN/g intranet and complex-app guidelines [R13, M06]; Carbon design system for patterns [R19]. No internal-tool design write-ups from named companies were researched.

## Gaps
Role-based access design, workflow/approval UX, call-center tool research, mobile field-worker tools, offline-first operations.
