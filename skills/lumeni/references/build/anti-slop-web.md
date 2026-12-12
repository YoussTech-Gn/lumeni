# Anti-slop: web

Use as a final pass in Build mode or during an Audit. The idea of named AI-design "slop" tells is credited to [Impeccable](https://github.com/pbakaus/impeccable) [M13]; every definition and check below is written for Lumeni. Treat each tell as a review prompt: confirm it harms the user's task, readability or contrast before flagging it, rather than flagging a style choice that fits the owner's brief.

## Tells and checks

- **Gradient hero pushing the task below the fold.** A tall decorative gradient banner fills the first viewport of a task-oriented app and pushes the primary form, list or action off-screen.
  Why: forces extra scrolling before the user can start.
  Check: `manual:open at 412×915 and 1440×900 and verify the primary task or call to action is visible without scrolling`
- **Cards nested in cards.** Bordered or shadowed cards sit inside other bordered or shadowed cards, adding clutter without adding grouping.
  Why: nested boxes shrink usable width at 320–412 px and blur the hierarchy.
  Check: `manual:inspect card containers for bordered or shadowed surfaces nested more than one level deep`
- **Gray text on colored backgrounds, contrast unmeasured.** Muted gray copy or icons sit on tinted cards, badges or gradients with contrast judged by eye [W03].
  Why: low contrast fails low-vision users and washes out on phones outdoors.
  Check: `probe:contrast`, `probe:manual-contrast`, `static_audit:style:hardcoded-color`
- **Icon tile above every heading.** Every section or feature heading carries the same decorative square icon badge that adds no meaning.
  Why: repetitive badges add noise and vertical height.
  Check: `manual:review headings and remove decorative icon tiles that do not distinguish actions or categories`
- **One font size for everything.** Body, headings, labels and metadata share near-identical sizes and weights instead of a tokenized type scale of at least 4 steps.
  Why: flat typography makes screens hard to scan.
  Check: `static_audit:style:type-literals`, `manual:verify at least 4 distinct token sizes separate page title, section heading, body and caption`
- **Emoji as icons.** Unicode emoji are used for navigation, buttons or status instead of a consistent icon set.
  Why: emoji render differently across platforms, are announced verbosely by screen readers and break visual consistency.
  Check: `manual:search UI components for emoji inside interactive controls or navigation`
- **Generic hero copy.** Headlines rely on hollow boilerplate ("Revolutionize your workflow", "Unlock the power of…"); see the suspect patterns in [copy-en](../language/copy-en.md).
  Why: vague claims waste the first screen and do not say what the product does.
  Check: `copy_lint:copy:suspect-phrase`
- **Spinner-only page loads.** A centered spinner replaces the whole page on every navigation or refetch instead of a layout shell or stale content.
  Why: full-page spinners hide structure and make slow networks feel slower; see [states](states.md).
  Check: `static_audit:nextjs:segment-states`, `manual:throttle the network and verify layout shells or skeletons appear instead of a blank spinner`
- **Modal for non-blocking information.** A blocking dialog interrupts the user to show a tip, confirmation or status that belongs inline.
  Why: it steals focus and adds a dismissal step to routine information.
  Check: `manual:review every dialog trigger and keep modals for decisions or tasks that need focus`
- **Toast for field errors.** Validation failures appear in a transient corner toast instead of next to the invalid field.
  Why: toasts disappear before the user fixes the input and separate the error from its field.
  Check: `probe:empty-submit`, `manual:submit invalid data and confirm every field error renders beside its input`
- **Fake urgency.** Countdown timers, "only 2 left" badges or pressure banners appear without a real deadline or stock count behind them [L01].
  Why: deceptive urgency erodes trust and can breach consumer-protection rules.
  Check: `manual:verify every countdown or scarcity claim maps to a real deadline or inventory count`
- **Placeholder as label.** Inputs rely on `placeholder` text instead of a persistent visible `<label>`.
  Why: the label disappears as soon as the user types, which hurts memory and error recovery.
  Check: `static_audit:web:placeholder-as-label`
- **Ghost button as the primary call to action.** The main action uses a low-emphasis outlined or text button that competes with or fades behind surrounding elements.
  Why: weak affordance hides the primary path.
  Check: `manual:identify the single primary action on each view and verify it has the strongest visual emphasis`
