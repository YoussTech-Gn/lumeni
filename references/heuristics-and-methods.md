# heuristics-and-methods.md

Use for walkthroughs and severity judgments within the selected scope. Sources: IDs in sources.md.

## 1. Nielsen's 10 usability heuristics [M01]
Broad rules of thumb, published 1994, last reviewed Jan 2024. In Full, give each a scoped verdict: Holds / Strained / Broken / Not assessable.
1. Visibility of system status: feedback quickly, ideally immediately; no consequential action without informing the user.
2. Match between system and real world: users' words and concepts, natural mapping; research uncovers their terminology and mental models.
3. User control and freedom: undo/redo, a clearly marked, discoverable exit (cancel).
4. Consistency and standards: internal (within the product) and external (industry/platform conventions). Jakob's Law: people spend most of their time on other products.
5. Error prevention: two error types, *slips* (inattention; use constraints and defaults) and *mistakes* (mental-model mismatch; remove memory burden, support undo, warn). Prevent high-cost errors first.
6. Recognition rather than recall: visible options, in-context help over long tutorials.
7. Flexibility and efficiency: accelerators hidden from novices, personalization, customization.
8. Aesthetic and minimalist design: every extra unit of information competes with relevant ones; it does not mean flat design.
9. Recognize, diagnose, recover from errors: plain language, no codes, precise problem, constructive solution, noticeable visual treatment.
10. Help and documentation: searchable, in context, concise concrete steps.
A problem that fits none goes under "Outside heuristics". Do not stretch a heuristic.

## 2. Severity [M02]
Severity combines **frequency** (common or rare), **impact** (easy or hard to overcome), **persistence** (one-time or repeated), plus market impact. NN/g's scale: 0 not a problem, 1 cosmetic, 2 minor, 3 major, 4 catastrophe (imperative to fix before release). One evaluator's severity ratings are unreliable; the mean of about three evaluators is satisfactory for many purposes, and ratings are best collected after the discovery pass. This package maps 4 to Critical, 3 Major, 2 Minor, 1 Polish.

## 3. Cognitive walkthrough [M03]
Task-based inspection of **learnability** for a new user; needs no users. At each step ask: (1) Will users try to achieve the right result? (2) Will they notice the correct action is available? (3) Will they associate that action with the result they want? (4) After acting, will they see progress? Any "No" fails the step. Best for complex, new or unfamiliar flows; overkill for ubiquitous patterns such as a basic e-commerce checkout. NN/g contrasts it with heuristic evaluation: a walkthrough asks a predefined set of questions from the user's point of view on common tasks, while a heuristic evaluation is more general and judges the whole product against guidelines without exploring users' perspectives [M03]. Use both when scope allows.

## 4. Usability testing (what an expert review cannot replace) [M04, M05]
- Observe realistic users doing realistic tasks (facilitator, tasks, design, participant). NN/g: even the best UX designers (or AI-based design tools) cannot design a perfect experience without iterative, observation-driven design, and no designer (or AI) can reliably predict how people will interact without observing them [M04].
- A qualitative study of one user group: about 5 participants; several small rounds beat one big study; add 3-4 per group when groups differ (for two groups) and at least 3 per group otherwise. Include participants who use assistive technology.
- Quantitative studies (task success, time on task) need larger samples.
- Use participant research when the open question concerns actual understanding or behavior. Select the method and sample for that question. Attribute only sessions actually provided.

## 5. Complex and data-heavy apps [M06, M07]
NN/g's eight guidelines for complex applications: promote learning by doing; help users adopt more efficient methods (embed in-context cues for accelerators; users tend to plateau at mediocre performance); provide flexible, fluid pathways; help users track actions and thought processes; coordinate transitions among tools and workspaces; reduce clutter without reducing capability; ease the move between primary and secondary information; make important information visually salient. For dashboards, length and 2D position communicate quantities fastest; color, shape and grouping show categories.

## 6. Laws of UX as mechanisms [M08]
Use in the "why" of a finding, never as a second scorecard. Examples from the index: Hick's Law (decision time grows with the number and complexity of choices), Fitts's Law (target distance and size), Jakob's Law, Doherty Threshold (<400 ms), Peak-End Rule, Postel's Law, Tesler's Law, Zeigarnik Effect, Cognitive Load, Choice Overload, Mental Model. They are heuristics, not hard thresholds (do not cite "7 plus or minus 2" as a design limit).

## 7. Book-derived checks (summaries only) [M09, M10, M11, M12]
- Krug: pages should be self-evident; people scan, satisfice and muddle through; trunk test (site, page, sections, options here, where am I, how to search); "clarity trumps consistency"; omit needless words.
- Norman: gulf of execution (how do I act?) and gulf of evaluation (did it work?); signifiers, mapping, feedback, conceptual model.
- Refactoring UI: hierarchy through weight and color, not size alone; constrained scales for spacing/type/color; de-emphasize secondary content; fewer borders.
- Cooper: design for goals (end, experience, life goals), not only tasks; personas should come from evidence.

## 8. Single-evaluator honesty
Mark ratings from a single evaluator provisional. If independent reviews were provided, preserve disagreements and explain reconciliation. Repeated AI passes do not establish human inter-rater reliability.
