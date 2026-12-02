# Playbook: AI and agent interfaces
Load for chat assistants, copilots, generative features and products where an agent takes actions for the user. Source IDs: sources.md. This playbook is newer than the others and has **no dedicated source yet**: its prompts apply registered heuristics [M01] to AI behavior and are judgment, not published findings. Do not cite them as research.

## Lens weights (judgment)
UX: **visibility of what the system is doing (high)**, user control and undo for agent actions (high), error and uncertainty recovery (high), trust calibration (high), efficiency for repeat prompts (medium).
UI: streaming and loading feedback (high), legibility of long output (medium-high), distinction between user, system and tool content (medium).

## Inspection prompts (each needs evidence)
- **Status [M01 1]:** while a response streams or an agent works, can the user tell it is working, what step it is on, and when it finished or failed? Is a stalled stream distinguishable from a slow one?
- **Control [M01 3]:** can the user stop generation, edit the prompt, regenerate, and undo or roll back an action the agent took? Is each consequential action previewed or confirmed before it runs?
- **Error recovery [M01 9]:** when the output is wrong, refused or empty, does the interface say what happened and offer a next step in plain language?
- **Uncertainty:** does the interface avoid presenting generated content as verified? Where a source, citation or confidence cue appears, can the user inspect what it points to? Treat the cue itself as an observation; whether it is accurate is **Unverified** without checking.
- **Content boundaries:** can the user tell their own text, model output, tool output and third-party content apart? Does the product show what data the agent can access and what it sent out?
- **Persistence:** are conversation state, drafts and in-progress agent tasks preserved across reload, interruption and offline moments?
- **Accessibility:** is streamed text announced without flooding a screen reader (a live region politeness choice), and can all controls be reached by keyboard? Claim assistive-technology behavior only if exercised [accessibility.md].

## Common failures to check
No stop control during long generation; irreversible agent actions with no preview; success shown before the action completes; error text that exposes internals; sources shown without a way to open them; conversation lost on refresh; disclosure of data access buried in settings.

## Benchmarks
None registered. Compare with the owner's named peer by opening it in the session and counting visible steps for the same task (see benchmarks.md).

## Gaps
No primary research registered for streaming latency thresholds, confidence displays, agent-action confirmation patterns or hallucination recovery. Add sources before turning any prompt here into a rule.
