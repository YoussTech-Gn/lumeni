# Playbook: games and entertainment
Load for mobile/PC/console games, interactive entertainment, quizzes, and gamified apps. Game "friction" can be intentional; judge against the intended experience, not against task-app heuristics.

## Lens weights (judgment)
UX: **time to first play (high)**, onboarding by doing (high), readable feedback loops (high), accessibility options (high), monetization transparency (high), session/interruption handling (medium-high).
UI: text legibility (high), button size and spacing (high), layout adapts to screen shapes and aspect ratios (high), asset resolution (medium), custom loading screens (medium).

## Sourced practice
- Apple's games guidance: let people play as soon as installation completes; provide great default settings; teach through play; defer requests until the right time; keep text always legible; keep buttons easy to use; adapt in-game menus to aspect ratios (16:10, 19.5:9, 4:3); integrate device features (rounded corners, camera housing); full-screen experience [P08].
- Loading: show something as soon as possible; let people do other things while loading; custom loading views can fit games; download large assets in the background [P09].
- Onboarding: don't let large downloads hinder onboarding; prefer letting people experience the app before asking for ratings or purchases [P03].
- Accessibility: Game Accessibility Guidelines organize basic/intermediate/advanced practices (e.g., remappable controls, large well-spaced buttons, no flicker reliance) [GA1 partly]; Xbox Accessibility Guidelines v3.2 give a structured QA set [GA2 partly].
- Engagement mechanics: audit for hidden costs, pressure timers and loss aversion; The FTC illustrates misleading timers and late fees [L01 partly]. Child audiences: privacy law not researched [L06].
- Low-end devices: budget for install size, memory and load time; web.dev budgets are for the web, but the baseline-device principle applies [P16].

## Common failures
Tutorial text walls; fixed layouts breaking on notches/aspect ratios; tiny tap targets; flashing effects; purchase prompts before first play; uncancellable timers; state loss on phone calls; no pause; color-only team/status; audio-only cues with no visual alternative.

## Benchmarks
Apple designing-for-games [P08]; Game Accessibility Guidelines [GA1]; Xbox guidelines [GA2].

## Gaps
Game-economy design, monetization ethics research, esports/competitive UX, controller-specific UI, low-end Android game performance data.
