# Lumeni · Agent guide

**Tagline:** Find what gets in the user's way, with evidence for every finding.

**Description:** Lumeni guides a text-capable AI agent through an evidence-based review of an existing interface. It adapts to the product, the user's task and the evidence available. Its output pairs prioritized findings with practical fixes and acceptance checks.

## Installation

The upstream package is [YoussTech-Gn/lumeni](https://github.com/YoussTech-Gn/lumeni) (MIT). The audit itself uses Markdown and relative links. No package installation, API key or vendor runtime is required.

1. When the user requests installation, download or clone the repository into an authorized directory. If your host has a documented skills directory, use its supported installation procedure. Otherwise use a project folder such as `skills/lumeni/`.
2. Preserve the directory tree. The entry point is [SKILL.md](SKILL.md); its references are in [references/](references/). [evals/](evals/), [docs/](docs/) and [examples/](examples/) are for maintainers and are not needed at runtime.
3. If an existing copy has local changes, preserve them and use a separate folder or present the differences. Verify the install by opening the entry point, the [report template](references/report-template.md) and one linked playbook. Report the location and whether the user must reference it explicitly in future chats.
4. With read-only or attachment-only access, use the supplied files for this session. State which material is accessible and how the user can supply the rest.

## Running a review

Use the workflow in [SKILL.md](SKILL.md) when the user requests an audit. Start from the evidence they supplied, pick the capability tier your session supports, select the relevant playbook, respect their scope and permissions, and report in their language. Installing the skill alone does not start an audit.

## Optional tooling

Tiers 0 and 1 need nothing beyond reading files. For Tier 2 measurements see [references/tooling.md](references/tooling.md).

- Detect first: look for `package.json`, installed binaries and connected MCP servers (such as a Playwright MCP server) before installing anything.
- Install on demand only: ask the user before running `npm install` or downloading a browser. Never install everything up front.
- Fall back cleanly: if a tool is unavailable, drop to the next lower tier and state what stayed unmeasured.
- The probe (`scripts/dom_probe.mjs`) exits with code 2 when its dependencies are missing; that is a signal to fall back, not an error to work around.
