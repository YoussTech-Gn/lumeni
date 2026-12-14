# Stack: React Native and Expo

Load with [guardrails](../build/guardrails.md) when `package.json` depends on `expo` or `react-native`. Web DOM tools (`dom_probe`) do not apply to native views; use Tier 1 static checks plus an existing native test runner (Maestro, Detox) when present.

**Bare React Native (no Expo):** Expo config plugins (`expo-localization`, `app.json`) and `expo-updates` do not apply. Configure RTL natively in Xcode (`knownRegions`) and Android (`AndroidManifest.xml` `android:supportsRtl="true"`), wrap the app root in `SafeAreaProvider` from `react-native-safe-area-context`, and prompt for a restart or use a native restart module after `I18nManager` changes [P33].

## 1. Safe areas and edge-to-edge

- **Handle system insets explicitly.** Android apps targeting SDK 35 on Android 15+ display edge-to-edge by default, drawing behind the status and navigation bars [P28]. Use `SafeAreaView` or `useSafeAreaInsets` from `react-native-safe-area-context` (installed with Expo Router templates) [P29]. Never hard-code `paddingTop: 44` or `50`. Navigator headers and tab bars handle their own insets; `headerShown: false` requires manual insets. (Version note: from Expo SDK 58, Expo Router no longer measures safe areas in JS on web, to keep streaming; use CSS `env(safe-area-inset-*)` on web routes [P29].)
  Why: hard-coded offsets clip content under notches, the Dynamic Island, status bars or gesture bars.
  Check: `static_audit:rn:hardcoded-safe-area`, `manual:inspect top and bottom bars on a notched iOS device and an Android 15+ edge-to-edge device`

## 2. Keyboard

- **Set `behavior` on both platforms.** Because Expo Android apps run edge-to-edge, the window no longer resizes for the soft keyboard; `KeyboardAvoidingView` without `behavior` leaves inputs covered on Android as well as iOS [P30]. Pass `useHeaderHeight()` as `keyboardVerticalOffset` under a header, and avoid combining `softwareKeyboardLayoutMode: "pan"` with `behavior="padding"` [P30].
  Why: obscured inputs and submit buttons block form completion.
  Check: `static_audit:rn:keyboard-avoiding-behavior`, `static_audit:rn:textinput-no-keyboard-handling`
- **Complex forms and tap handling.** For multi-field or chat screens, prefer `react-native-keyboard-controller` (`KeyboardAwareScrollView`, `KeyboardToolbar`), which needs a development build and `react-native-reanimated` [P30]. Keep the focused input and submit action visible, set `keyboardShouldPersistTaps="handled"` on scroll containers with buttons, and wire `returnKeyType` plus focus chaining between fields.
  Why: without `keyboardShouldPersistTaps="handled"`, tapping Submit while the keyboard is open only dismisses the keyboard.
  Check: `manual:focus the last input on iOS and Android, verify Submit stays visible and activates on one tap`

## 3. Lists and performance (low-end Android first)

- **Virtualize long lists.** Use FlashList or `FlatList` (with `keyExtractor`, and `getItemLayout` for fixed-height rows) for long or remote datasets. Never render remote collections with `ScrollView` + `.map()`. Memoize list item components and keep callbacks stable.
  Why: unvirtualized lists exhaust memory and drop frames on low-end Android devices.
  Check: `static_audit:rn:scrollview-map`, `manual:scroll a 100+ item list on a budget Android device and check for dropped frames`
- **Images, animation and delegation.** Use `expo-image` with caching and placeholders; animate `transform` and `opacity` only. Defer deeper rendering and profiling rules to Callstack's [`react-native-best-practices`](https://github.com/callstackincubator/agent-skills/blob/main/skills/react-native-best-practices/SKILL.md) and Vercel's [`react-native-skills`](https://github.com/vercel-labs/agent-skills/blob/main/skills/react-native-skills/SKILL.md); do not duplicate them.
  Why: uncached images waste mobile data and layout animations jank on the JS thread.
  Check: `manual:verify list images use caching and placeholders and animations avoid layout properties`

## 4. Touch targets

- **Platform target minimums.** Keep interactive controls at least 44×44 pt on iOS [P01] and 48×48 dp on Android (Material 3) [P13]. Add `hitSlop` or padding to small icon buttons so the hit box reaches the minimum without overlapping neighbors. Prefer `Pressable` over `TouchableOpacity` for role-appropriate feedback.
  Why: undersized or overlapping hit boxes cause mis-taps during one-handed use.
  Check: `static_audit:rn:touch-target-hitslop`, `static_audit:rn:touchable-opacity`, `manual:measure icon button hit boxes and the spacing between adjacent controls`

## 5. Screen readers

- **Expose name, role, state and language.** Set `accessibilityLabel` on every icon-only pressable, `accessibilityRole` (`button`, `link`, `header`, `tab`, …), `accessibilityState` (`disabled`, `selected`, `checked`, `expanded`), and `accessibilityHint` only when the outcome is not obvious from the label [P32]. On iOS, set `accessibilityLanguage` (a BCP 47 tag) on mixed-language text so VoiceOver switches voice, for example a French name inside Arabic UI [P32]. Group related card content with `accessible` and announce async status changes. Claim VoiceOver or TalkBack behavior only if exercised on a device.
  Why: unlabelled pressables announce as a generic "button" and wrong-voice synthesis garbles multilingual names.
  Check: `static_audit:rn:icon-only-label`, `manual:walk the screen with VoiceOver or TalkBack and record what was exercised`

## 6. Text scaling

- **Never block font scaling on body text.** Do not set `allowFontScaling={false}` on readable copy. Use `maxFontSizeMultiplier` only on tight chrome (tab labels, badges) with a documented reason. Let text containers grow vertically instead of setting a fixed `height`.
  Why: blocking scaling excludes low-vision users; fixed heights clip enlarged text and tall Arabic diacritics.
  Check: `static_audit:rn:font-scaling-disabled`, `manual:raise the OS font scale to 200% and verify no text clips or overlaps`

## 7. RTL and `I18nManager` (Expo)

- **SDK-aware RTL configuration.** From Expo SDK 58, RTL follows `I18nManager` and is configured through the `expo-localization` config plugin options `supportsRTL` (default `true`) and `forcesRTL` (default `false`) [P31]. Earlier SDKs differed (RTL was disabled in Expo Go), so state the project's SDK version [P31]. Test Arabic with `forcesRTL` in a development build.
  Why: assumptions from older SDKs or Expo Go hide broken RTL layouts until production.
  Check: `manual:confirm the Expo SDK version and test Arabic in a development build with forcesRTL`
- **Reload after a runtime direction switch.** `I18nManager.forceRTL()` and `allowRTL()` take full effect only on the next app start, and dynamic overrides do not persist in Expo Go [P31], [P33]. Call `Updates.reloadAsync()` (from `expo-updates`) or show a localized restart prompt; never leave a half-mirrored screen.
  Why: switching locale without reloading mixes RTL text with LTR navigation and layout.
  Check: `static_audit:rn:force-rtl-no-reload`
- **Logical styles, icons and text alignment.** Use `marginStart`/`marginEnd`, `paddingStart`/`paddingEnd` and `start`/`end` instead of `left`/`right`. Mirror only directional icons with `transform: [{ scaleX: I18nManager.isRTL ? -1 : 1 }]`. Avoid a hard-coded `textAlign: "left"`; use the default `"auto"` or `"start"`/`"end"`, which follow the layout direction [P33].
  Why: physical style props and fixed left alignment break reading flow in Arabic.
  Check: `static_audit:rn:physical-style`, `static_audit:rn:directional-icon`

## 8. Navigation and gestures

- **Native navigation chrome.** Prefer native stack and native tab navigators over custom JS navigators; configure navigator headers instead of rebuilding them with `headerShown: false`. Keep screen-edge swipe-back free of horizontal carousels, and let RTL back-swipe follow the platform. Sheets dismiss by both swipe and an explicit control.
  Why: custom headers and blocked edge swipes break muscle memory and platform accessibility shortcuts.
  Check: `manual:test edge swipe-back and sheet dismissal in both LTR and RTL`
- **Deep links restore screen and params.** Configure URL routes and linking (Expo Router file routes with `useLocalSearchParams`, or React Navigation linking config) so deep links open the exact screen with its filter or record parameters intact [P51].
  Why: broken deep links drop users on the home screen and lose shared or notification context.
  Check: `manual:open a deep link with query params from outside the app and verify the target screen and params restore`

## 9. Android back button

- **Modal and `BackHandler` discipline.** Always pass `onRequestClose` to React Native `<Modal>`; the Android hardware back button calls `onRequestClose`, and `BackHandler` events are not emitted while the modal is open [P33]. Custom `hardwareBackPress` listeners return `true` only when they consume the event [P33]. Confirm before discarding unsaved multi-step form data.
  Why: without `onRequestClose`, Android users are trapped in a modal with a dead back button.
  Check: `static_audit:rn:modal-no-request-close`, `manual:press Android hardware back on every modal and multi-step form`

## 10. Offline and 3G resilience

- **Four-state screens and stale data.** Every network screen handles loading, empty, error and offline states and keeps stale content visible while revalidating [P17]. Set request timeouts with a user-triggered retry, show image placeholders, keep optimistic updates to reversible actions, and never block the UI on analytics or remote config. See [states](../build/states.md).
  Why: unstable mobile networks otherwise blank out working screens or spin forever.
  Check: `static_audit:rn:state-branches`, `manual:toggle airplane mode on a loaded screen, reload, and verify stale content and a retry control`

## 11. Alerts and feedback

- **Reserve `Alert.alert` for rare confirmations.** Use native alerts only for uncommon irreversible confirmations. Show success by updating the UI (never a "Success!" alert), keep field validation inline, localize every alert button label, and keep colors and copy in the theme and i18n layers.
  Why: modal alerts interrupt routine tasks and hard-coded English buttons break localized apps.
  Check: `static_audit:rn:alert-success`, `static_audit:rn:hardcoded-color`, `static_audit:rn:hardcoded-string`
