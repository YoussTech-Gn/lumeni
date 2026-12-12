# Playbook: health and wellness
Load for health information, symptom checkers, fitness, mental wellbeing, telehealth, clinic booking. First determine whether the product is medical (diagnosis/treatment claims) or general wellness; this changes what you may recommend. This package gives UX evidence only; it never gives medical or legal advice.

## Lens weights (judgment)
UX: **comprehension and safety of content (high)**, privacy and consent (high), error prevention in data entry (high), accessibility (high), motivation without coercion (medium), onboarding data minimization (high).
UI: legibility, contrast and text size (high), calm hierarchy (medium-high), unambiguous charts/progress (high), consistency of status colors (high).

## Sourced practice
- Health literacy: the NHS says many UK adults struggle to read and understand medical content written for the public, that content should be written at a level most users can understand, and that research with low-health-literacy users benefits everyone; it links low literacy to health inequality and estimates up to 5% of national health spending is affected (the NHS's own estimate) [G05]. UK evidence only.
- Accessibility: NHS requires WCAG 2.2 AA for its services [G06 partly].
- Data requests: request health data only when needed, add a descriptive message to the system permission screen, manage sharing in system privacy settings rather than custom screens, provide a coherent privacy policy [P07]; general privacy rules [P19].
- Progress rings and charts: use platform rings only for their meaning, one person per ring, never as ornament [P07]; make charts accessible and simple [P10].
- Forms: ask only what you need, once; validate after submit with plain-language fixes [G01]-[G04].
- Older users: 12-point default minimum (NN/g, dated) and enlargeable text [R15].
- Streaks/goals: engagement mechanics can push unhealthy behavior; separate motivation from pressure. Duolingo case shows goal and streak separation (language learning, not health) [R17]. Hypothesis for wellness.

## Common failures
Jargon and abbreviations unexplained; no distinction between information and medical advice; emergency path hidden or absent; permission prompts at first launch; sensitive data visible on lock screen/notifications (hypothesis); color-only status; unit confusion (kg/lb, mg/ml, 24h/12h) without validation; streak guilt copy; no export/delete of own data; dosage or reminder timing errors untested.

## Benchmarks
Standards: NHS service manual [G05, G06], Apple HealthKit/privacy [P07, P19].

## Gaps
Clinical safety standards, health regulation (HIPAA/GDPR/local), mental-health safety UX, telehealth patterns, culturally specific health communication in the owner's market [L06]. Require clinical review for any health claim.
