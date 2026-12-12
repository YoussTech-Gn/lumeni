# Lumeni · UX and UI audit skill for AI agents

**Find what gets in a user's way, see the evidence, and decide what to fix first.**

Use Lumeni to review the UX, UI and accessibility of an existing website or mobile app. Give your agent a link it can open, a project it can run, or access to a test build. Name the tasks your users care about. The agent follows those journeys with the tools available to it and reports what works, where people may run into trouble, and how to verify each fix. Ask in the language you want the report in.

## Review your app

1. **Give your agent the skill.** With Node.js, install it with the [skills CLI](https://www.skills.sh/docs/cli):

   ```sh
   npx skills add YoussTech-Gn/lumeni
   ```

   If your agent can download files instead, copy this message into your chat:

   ```text
   Download https://github.com/YoussTech-Gn/lumeni into my workspace.
   Follow AGENTS.md to set it up for this agent.
   ```

2. **Point the agent to your app.** Share its URL or open the project in your agent's workspace. For screens behind sign-in, provide an authorized test session. For example:

   ```text
   Use Lumeni for a full UX and UI audit of the store in this workspace.
   Run it locally and follow a shopper from finding a product to reviewing
   the cart on mobile and desktop. Prioritize the fixes and tell me
   which steps you could inspect.
   ```

If the agent cannot operate the app, a short recording of the journey, a screenshot of a particular screen, or relevant source files can support a narrower review. For a local demo, point a browser-capable agent to the [sample Arabic booking form](bench/fixtures/web/reservation.html) and ask it to review the booking flow.

## What a finding looks like

*Illustrative example from a fictional product page.*

| | Example |
|---|---|
| **Observed** | The page shows $48 and $36 beside the product name. Both prices use the same style and neither has a label. |
| **Possible impact** | A shopper comparing products may have to open the cart to confirm the current price. |
| **Suggested change** | Label $48 as “Was” and $36 as “Now.” Give the current price more visual weight. |
| **How to verify it** | Show the revised page to a shopper. Before they open the cart, ask what this item costs today and what tells them so. |

Lumeni has three modes. **Audit** reviews an existing product. **Build** gives your agent guardrails while it writes new UI, with Next.js, React Native/Expo and plain web stacks and Arabic, French and English copy rules. **Ship-check** reviews a pull request and reports only what the change touched. See a sample: [Ship-check on an Expo app and its copy](examples/ship-check-expo-and-copy.md).

Lumeni works at three capability tiers and says which one it used: evidence only (screenshots, recordings), static code, or a live runtime. With source code it runs [static checks](skills/lumeni/references/tooling.md) (34 rules for web, Next.js and React Native/Expo) and a copy linter for Arabic, French and English locale files. With a browser it can also record computed contrast, target sizes, reflow, focus and dialog behavior, and axe results. Results can be exported as SARIF for GitHub code scanning; a [workflow example](examples/ci/lumeni-ship-check.yml) is included. Without one, it reports what it could not measure and never invents a number.

The skill draws on [published research and design guidance](skills/lumeni/references/core/sources.md) to choose what to inspect. Each finding points back to evidence from your product. With a screenshot, it can review visible wording and layout. A recording or test session lets it follow what happens after a tap.

See a complete short report: [Quick audit of the booking fixture](examples/reservation-quick-audit.md).

## How well do the checks work?

The maintainers run every check against fixtures with known problems and a clean twin of each. On 2026-12-12 all 11 fixture sets passed with every expected finding reported and no false report on the clean twins ([results](bench/results/2026-12-12.json)). These fixtures are constructed to test the rules, so read the result as "the checks do what they say", not as an accuracy score on real apps. Read how the pieces fit in the [architecture notes](docs/ARCHITECTURE.md).

## Choose the size of the review

| Choose | When you want to… |
|---|---|
| **Quick** · default | Review one screen or task, such as finding the current price. Get the main obstacles, strengths and next check. |
| **Full** | Follow named tasks across roles or devices, such as booking and cancelling on mobile and desktop. Get a coverage map, prioritized findings and a re-check plan. |

You can also share source code or an authorized test environment. If you only have a description, the agent helps scope the review and identifies the smallest useful piece of evidence to provide.

<details>
<summary><strong>Other ways to install</strong></summary>

[Download the ZIP](https://github.com/YoussTech-Gn/lumeni/archive/refs/heads/main.zip) and extract it, or clone the repository:

```sh
git clone https://github.com/YoussTech-Gn/lumeni.git
```

The installable skill is the `skills/lumeni/` folder only; `bench/`, `evals/`, `docs/`, `tools/` and `examples/` are for maintainers. Copy `skills/lumeni/` into your agent's skills location, or keep it in your project and ask the agent to read `skills/lumeni/SKILL.md`. For attachment-only chats, upload `SKILL.md`, the report template and the references needed for your task.

</details>

## After the audit: design with Provenia

[Provenia](https://github.com/YoussTech-Gn/Provenia) is our companion skill for UI design and frontend work. When you're ready to act on a Lumeni finding, give Provenia the finding, the current screen and the acceptance check. For the price example above, ask it to redesign the price labels so a shopper can identify today's price before opening the cart. Then use Lumeni to review the revised screen. For agent-to-agent handoff, ask Lumeni for the optional [`lumeni-handoff.json`](skills/lumeni/references/core/report-template.md#agent-handoff-json) so findings, evidence IDs and acceptance checks transfer without retyping.

[Agent setup guide](AGENTS.md) · [Skill router](skills/lumeni/SKILL.md) · [Tooling](skills/lumeni/references/tooling.md) · [Changelog](CHANGELOG.md) · [Report template](skills/lumeni/references/core/report-template.md) · [Product playbooks](skills/lumeni/references/playbooks/)

## License

MIT. See [LICENSE](LICENSE).
