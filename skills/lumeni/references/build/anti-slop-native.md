# Anti-slop: native

Use as a final pass in Build mode or during an Audit of React Native or Expo apps. Expo's [`native-slop.md`](https://github.com/expo/skills/blob/main/plugins/expo/skills/expo-design-system/references/native-slop.md) catalogs 20 native anti-patterns [M14]. Lumeni links it rather than copying it, names each tell briefly below in its own words, and adds the multilingual, RTL and 3G tells Expo does not cover.

## 1. Expo's 20 native tells (summary; see [M14] for the replacements)

1. Custom centered dialog instead of a native sheet (`manual:compare with the platform sheet`).
2. Sheet that closes only by a corner X, not by swipe (`manual:swipe down to dismiss`).
3. Emoji used as icons or tab glyphs (`manual:inspect icons`).
4. Decorative gradient hero pushing the task off-screen (`manual:check the first viewport`).
5. Custom floating pill tab bar instead of native tabs (`manual:inspect the tab bar`).
6. Downloaded display font replacing readable system type (`static_audit:style:type-literals`).
7. Every list row wrapped in nested shadowed cards (`manual:inspect list grouping`).
8. Heavy shadows used instead of type and surface hierarchy (`manual:inspect elevation`).
9. Thin gray web-style borders around every container (`manual:inspect borders`).
10. `Alert.alert` for routine actions, success or field errors (`static_audit:rn:alert-success`).
11. Rebuilt custom header (`headerShown: false`) losing native chrome (`manual:inspect headers`).
12. Uniform 16 px spacing everywhere hiding grouping (`static_audit:style:spacing-literals`).
13. `TouchableOpacity` flash or uniform squish on rows (`static_audit:rn:touchable-opacity`).
14. Staggered entrance animations replaying on every visit (`manual:revisit the screen`).
15. Promotional onboarding carousel before the first useful screen (`manual:check the first launch`).
16. Wrong platform idiom, iOS chrome on Android or the reverse (`manual:compare iOS and Android`).
17. Content under the notch or bars, or hard-coded top offsets (`static_audit:rn:hardcoded-safe-area`).
18. Hard-coded hex colors breaking dark mode (`static_audit:rn:hardcoded-color`).
19. Full-screen spinner or false empty flash on first fetch (`static_audit:rn:state-branches`).
20. Keyboard covering the focused input or needing two taps (`static_audit:rn:keyboard-avoiding-behavior`, `static_audit:rn:textinput-no-keyboard-handling`).

## 2. Lumeni additions (multilingual, RTL and 3G)

- **Unmirrored directional icons in RTL.** Back arrows, chevrons or forward indicators keep pointing left-to-right when `I18nManager.isRTL` is true.
  Why: icons pointing the wrong way invert navigation cues in Arabic.
  Check: `static_audit:rn:directional-icon`, `manual:inspect navigation bars and list chevrons with forcesRTL enabled`
- **Arabic text clipped by a fixed `height` or tight `lineHeight`.** Text containers set a fixed height or a Latin-sized `lineHeight` that cuts Arabic ascenders, descenders or diacritics.
  Why: clipped diacritics make Arabic hard to read and can change meaning.
  Check: `manual:render Arabic strings at 100% and 200% font scale and inspect vertical bounds`
- **French strings truncated by fixed-width buttons.** Buttons, tabs or chips have widths sized for short English labels and cut longer French ones.
  Why: truncated action labels hide what a button does on 360 dp phones.
  Check: `copy_lint:copy:length-risk`, `manual:switch to fr on a 360 dp screen and verify no button or tab label is cut`
- **`Alert.alert` with English-only buttons in a localized app.** Alerts omit localized button labels and fall back to OS defaults or a hard-coded "OK" or "Cancel" in a French or Arabic UI.
  Why: mixed-language confirmations undermine trust at critical moments.
  Check: `static_audit:rn:hardcoded-string`, `copy_lint:copy:untranslated`, `manual:trigger every Alert.alert in fr and ar and verify every button label is translated`
- **Spinners with no timeout or offline message on 3G.** Requests spin forever on slow or dropped connections with no timeout, offline banner or retry; see [states](states.md).
  Why: users on unstable 3G/4G wait without knowing whether to retry or leave.
  Check: `static_audit:rn:state-branches`, `manual:throttle to 3G or drop the connection mid-request and confirm a timeout and a retry control appear`
