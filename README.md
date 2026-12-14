# Lumeni

**Build better interfaces. Find problems with evidence. Check the fixes.**

Lumeni is an open-source UI and UX skill for AI coding agents. It helps your agent build interfaces, review an existing website or mobile app, and check UI changes before they ship.

Version 5 covers Next.js, React Native/Expo, and plain web projects. It includes guidance for accessibility, Arabic, French and English copy, right-to-left layouts, and products used on low-end Android devices or unreliable networks.

## Get started

Install Lumeni with the [skills CLI](https://www.skills.sh/docs/cli):

```sh
npx skills add YoussTech-Gn/lumeni-ux
```

Then ask your agent to use it. Give the agent your project, a URL it can open, or screenshots of the screens you want reviewed.

```text
Use Lumeni to review the checkout in this project on mobile.
Check labels, validation, loading and error states, and keyboard access.
Show the evidence for each finding and how to verify the fix.
```

Ask in the language you want the report in. For screens behind sign-in, use an authorized test session.

### Manual installation

Clone or [download the repository](https://github.com/YoussTech-Gn/lumeni-ux/archive/refs/heads/main.zip), then copy **`skills/lumeni/`** into your agent's skills folder. You can also keep it in your project and ask the agent to read `skills/lumeni/SKILL.md`.

Only that folder is the installable skill. The rest of this repository contains contributor tools, examples and tests. See [AGENTS.md](AGENTS.md) for setup details.

## Choose what you need

| Mode | Use it for | Example request |
|---|---|---|
| **Build** | Applying UI guardrails while writing code | “Build this booking form with Lumeni. Include loading, empty, error and success states.” |
| **Audit** | Reviewing an existing screen or user journey | “Use Lumeni to audit the sign-up flow on mobile.” |
| **Ship-check** | Reviewing the UI affected by a change | “Use Lumeni to review this PR and explain what still needs checking.” |

An audit is **Quick** by default: one screen or task. Ask for a **Full** audit when you need several journeys, roles or devices covered.

## What you get

Each finding explains:

- What the agent observed, and where.
- How it could affect the user's task.
- The smallest useful change.
- A concrete check to confirm the fix.

For example, an agent might find that a form uses a placeholder without a label. The report points to the input, explains that the hint disappears while typing, and asks you to verify that the field stays identifiable after entering a value.

See a [sample audit](examples/reservation-quick-audit.md) or a [ship-check of an Expo app and its copy](examples/ship-check-expo-and-copy.md).

## What can Lumeni check?

The tools your agent has determine the depth of the review.

| Available evidence | What the agent can inspect |
|---|---|
| Screenshots or recordings | Visible layout, wording and the interactions shown |
| Source code | Selected accessibility patterns, state handling, styles, locale files and RTL support |
| A running web app and browser tools | Computed contrast, target sizes, reflow, and exercised focus, dialog and form behavior |

Version 5 includes 34 static rules for web and mobile code, a copy linter for locale files, and a browser probe. It also supports SARIF export for code scanning and comparison of evidence before and after a fix.

The Markdown skill can be used without installing script dependencies. Optional scripts use Node.js 22 or newer; the static auditor needs Babel's parser, and the browser probe needs Playwright and axe. Find commands and setup instructions in [Tooling](skills/lumeni/references/tooling.md).

Lumeni reports what it checked and what remains unverified. Static checks cannot prove how an interface behaves on a device. Browser checks do not replace screen-reader testing or establish WCAG conformance.

## Understand the results

Script results distinguish **measured facts** from **candidates** that need judgment. The agent uses that evidence to explain the finding and its priority.

The [benchmark fixtures](bench/fixtures/) test known cases and clean counterparts. They help catch regressions; they do not establish accuracy across real products. See the [architecture notes](docs/ARCHITECTURE.md) for how the tools and evidence fit together.

## Keep going

- [Contribute](CONTRIBUTING.md): report a problem, improve guidance or add a check.
- [Changelog](CHANGELOG.md): see what changed.
- [Provenia](https://github.com/YoussTech-Gn/Provenia): our companion skill for UI design and frontend work. Give it a Lumeni finding and its acceptance check, then review the result with Lumeni.

## License

MIT. See [LICENSE](LICENSE).
