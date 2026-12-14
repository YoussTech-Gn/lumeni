# Lumeni · Agent guide

**Tagline:** Find what gets in the user's way, with evidence for every finding.

**Description:** Lumeni guides a text-capable AI agent through an evidence-based review of an existing interface. It adapts to the product, the user's task and the evidence available. Its output pairs prioritized findings with practical fixes and acceptance checks.

## Installation

The upstream package is [YoussTech-Gn/lumeni-ux](https://github.com/YoussTech-Gn/lumeni-ux) (MIT). The audit itself uses Markdown and relative links. No package installation, API key or vendor runtime is required.

1. When the user requests installation, download or clone the repository into an authorized directory. If your host has a documented skills directory, use its supported installation procedure. Otherwise use a project folder such as `skills/lumeni/`.
2. Install only [skills/lumeni/](skills/lumeni/) and preserve its tree. The entry point is [skills/lumeni/SKILL.md](skills/lumeni/SKILL.md), a router; its references are in [skills/lumeni/references/](skills/lumeni/references/) and its optional scripts in `skills/lumeni/scripts/`. [bench/](bench/), [evals/](evals/), [docs/](docs/), [tools/](tools/) and [examples/](examples/) are for maintainers and must not be installed: `bench/answers/` holds expected results.
3. If an existing copy has local changes, preserve them and use a separate folder or present the differences. Verify the install by opening the entry point, the [report template](skills/lumeni/references/core/report-template.md) and one linked playbook. Report the location and whether the user must reference it explicitly in future chats.
4. With read-only or attachment-only access, use the supplied files for this session. State which material is accessible and how the user can supply the rest.

## Running a review

Follow the router in [SKILL.md](skills/lumeni/SKILL.md): it picks the mode (Build, Ship-check or Audit), the stack file, the language files and the capability tier, and loads at most four reference files. Respect the user's scope and permissions and report in their language. Installing the skill alone does not start anything.

## Optional tooling

Tiers 0 and 1 need nothing beyond reading files. For the scripts (`static_audit`, `copy_lint`, `dom_probe` and helpers) see [tooling](skills/lumeni/references/tooling.md).

- Detect first: look for `package.json`, installed binaries and connected MCP servers (such as a Playwright MCP server) before installing anything.
- Install on demand only: ask the user before running `npm install` or downloading a browser. Never install everything up front.
- Fall back cleanly: if a tool is unavailable, drop to the next lower tier and state what stayed unmeasured.
- Every script exits with code 3 when an optional dependency is missing (2 is a usage error, 4 an internal error, the same codes as Provenia); that is a signal to fall back, not an error to work around.
