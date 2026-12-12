# Build mode

Load with [guardrails](../build/guardrails.md) and the stack file chosen in the router. Use while writing or changing UI.

1. **Adopt before you build.** Find the existing tokens, theme, components and i18n setup, and reuse them. Never introduce a second token system, icon set or string layer.
2. **Write a five-line UI brief before coding:** user and task; success state; the states needed (see [states](../build/states.md)); locales and directions; target devices and network.
3. **Implement** while applying the guardrails and the stack file. Use the [web](../build/anti-slop-web.md) or [native](../build/anti-slop-native.md) anti-slop list as a final look.
4. **Self-verify (mandatory).** Run `static_audit` and `copy_lint` on the files you touched (see [tooling](../tooling.md)). Run `dom_probe` when a dev server or preview URL is available and allowed. Fix every `measured` entry or explain why it does not apply. Judge each `candidate` explicitly: fixed, dismissed with a reason, or left open. A script that exits `3` is missing a dependency: say what stayed unchecked.
5. **Report** with the [Build Report](../core/report-template.md#build-report): at most 15 lines covering rules applied, scripts run with counts, open candidates with reasons, and what was not verified (devices, screen readers, real network, native-speaker review).
6. **Never claim** "accessible", "RTL-ready" or "production-ready". Say what was checked.

If a guardrail conflicts with the owner's design system or an explicit request, follow the owner, keep the rule ID in the report as "not applied" with the reason, and name the risk in one line.
