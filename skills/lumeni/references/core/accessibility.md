# accessibility.md

Use the checks that apply to the scoped platform, task and available evidence. Check criterion applicability and exceptions before filing. Report what was checked manually, automatically, and not at all. Never claim full WCAG conformance from screenshots, code, a scanner or a partial flow. Keep WCAG minimums separate from platform recommendations.

## 1. WCAG 2.2 AA checks (web) [W01]
| Check | Criterion | Test |
|---|---|---|
| Text contrast | 1.4.3 Contrast (Minimum) | 4.5:1 for text (3:1 large text); include placeholder text, check exceptions, and compare the unrounded ratio from actual colors [W03] |
| Non-text contrast | 1.4.11 | 3:1 for UI components and states, graphical objects |
| Reflow | 1.4.10 | No two-dimensional scrolling at 320 CSS px width (vertical content) |
| Resize text | 1.4.4 | Text resizes to 200% without loss of content or function |
| Target size | 2.5.8 (AA, new in 2.2) | Pointer targets at least 24x24 CSS px, with exceptions; check the exceptions before filing [W02] |
| Focus not obscured | 2.4.11 (AA, new) | Focused element is not entirely hidden by sticky headers or banners |
| Dragging | 2.5.7 (AA, new) | Drag actions have a single-pointer alternative |
| Consistent help | 3.2.6 (A, new) | Help mechanisms appear in the same relative place across pages |
| Redundant entry | 3.3.7 (A, new) | Do not ask again for information already given in the same process (with exceptions) |
| Accessible authentication | 3.3.8 (AA, new) | No cognitive-function test (e.g. memorizing a password) unless an alternative or paste/password manager support exists |
Also check: keyboard operability and visible focus, names for inputs and icon-only buttons, heading and landmark structure, error identification and suggestion, not relying on color alone, captions/transcripts, reduced motion, no flashing.

## 2. Platform sizes and text (recommendations, not WCAG)
| Item | Value | Source |
|---|---|---|
| iOS/iPadOS control size | default 44x44 pt, minimum 28x28 pt | [P01], [P08] |
| iOS custom text | default 17 pt, minimum 11 pt; support enlargement of at least 200% (Dynamic Type) | [P01] |
| Contrast per Apple | 4.5:1 up to 17 pt; 3:1 at 18 pt and above, or bold | [P01] |
| Material/Android targets | 48x48 dp minimum | [P13] excerpt only |
| Information not by color alone | use shapes, text, patterns, haptics | [P01], [P14] |
| Reduce Motion | reduce zooming, scaling, peripheral and repetitive animation | [P01] |
| Label every interactive element for screen readers | Android: give every interactive element a descriptive label | [P14] |
| Charts | make every chart accessible; keep it simple; prefer common chart types | [P10] |

## 3. Testing evidence rules
- A visible contrast concern is a *risk* until measured from actual foreground/background values.
- An element dump or scanner result is not a screen-reader test. Claim VoiceOver, TalkBack or NVDA behavior only if exercised. Automated tools find only a subset of issues.
- Real users with assistive technology reveal problems others do not [M04].

## 4. Special audiences and domains
- Health content: low health literacy is common (see playbook health-wellness); NHS requires services to meet WCAG 2.2 AA [G06 partly].
- Games: Game Accessibility Guidelines (basic/intermediate/advanced: remappable controls, large well-spaced controls, adjustable speed, haptic toggles, no reliance on flicker) [GA1]; Xbox Accessibility Guidelines v3.2 for QA checklists [GA2].
- Older users and children: see [audience-and-context.md](../audience-and-context.md).
- Media: provide captions and a transcript when the video carries vital information [P14].
