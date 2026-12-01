# Lumeni · UX and UI audit skill for AI agents

**Find what gets in a user's way, see the evidence, and decide what to fix first.**

Use Lumeni for a usability review, accessibility check or design critique of an existing website or mobile app. Start with one screenshot and a task someone is trying to complete. The report shows what works, where the interface may cause trouble, and how to check whether a change helps. Ask in the language you want the report in.

## Try it with one screenshot

1. **Give your agent the skill.** If it can download files, copy this message into your chat:

   ```text
   Download https://github.com/YoussTech-Gn/lumeni into my workspace.
   Follow AGENT.md to set it up for this agent.
   ```

2. **Attach a screenshot and name the task.** For example, attach a mobile product page and ask:

   ```text
   Use Lumeni on this product page. Can a shopper tell which price
   they will pay? Show me the evidence and the first change you'd test.
   ```

**Want to try it before sharing your own work?** After downloading Lumeni, open the [sample Arabic booking form](evals/fixtures/reservation.html) locally in a browser and take a screenshot. Ask your agent whether a customer can tell how to reserve a seat.

## What a finding looks like

*Illustrative example from a fictional product page.*

| | Example |
|---|---|
| **Observed** | The page shows $48 and $36 beside the product name. Both prices use the same style and neither has a label. |
| **Possible impact** | A shopper comparing products may have to open the cart to confirm the current price. |
| **Suggested change** | Label $48 as “Was” and $36 as “Now.” Give the current price more visual weight. |
| **How to verify it** | Show the revised page to a shopper. Before they open the cart, ask what this item costs today and what tells them so. |

The skill draws on [published research and design guidance](references/sources.md) to choose what to inspect. Each finding points back to evidence from your product. With a screenshot, it can review visible wording and layout. A recording or test session lets it follow what happens after a tap.

[Share this example](https://github.com/YoussTech-Gn/lumeni#what-a-finding-looks-like)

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

Keep `SKILL.md` and the `references/` folder together. If your agent supports skill folders, use its documented location. Otherwise keep the folder in your project and ask the agent to read `SKILL.md`. For attachment-only chats, upload the skill, the report template and the references needed for your task.

</details>

[Agent setup guide](AGENT.md) · [Audit workflow](SKILL.md) · [Report template](references/report-template.md) · [Product playbooks](references/playbooks/)
