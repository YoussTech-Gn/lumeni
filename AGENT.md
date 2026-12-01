# UX Audit · Agent guide

**Tagline:** Find what gets in the user's way, with evidence for every finding.

**Description:** UX Audit guides a text-capable AI agent through an evidence-based review of an existing interface. It adapts to the product, the user's task and the evidence available. Its output pairs prioritized findings with practical fixes and acceptance checks.

## Installation

The upstream package is [YoussTech-Gn/ux-audit](https://github.com/YoussTech-Gn/ux-audit). The audit uses Markdown and relative file links. No package installation, API key or vendor-specific runtime is required.

1. When the user requests installation, download or clone the repository into an authorized directory. If your host has a documented skills directory, use its supported installation procedure. Otherwise use a project folder such as `skills/ux-audit/`.
2. Preserve the directory tree. The runtime entry point is [SKILL.md](SKILL.md). Its references live in [references/](references/). The [evaluation cases](evals/cases.md) are for maintainers.
3. If an existing copy has local changes, preserve them and use a separate folder or present the differences. Verify installation by opening the entry point, [report template](references/report-template.md) and a linked playbook from the installed copy. Report the location and whether the user must explicitly reference it in future chats.
4. With read-only or attachment-only access, use the supplied files for this session. State which material is accessible and how the user can supply missing references.

## Running a review

Use the workflow in [SKILL.md](SKILL.md) when the user requests an audit. Start from the product evidence they supplied. Select the relevant playbook, respect their scope and permissions, then report the findings in their language. Installing the skill alone does not initiate a product audit.
