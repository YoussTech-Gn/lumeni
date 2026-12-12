# Stack: Flutter, SwiftUI and Compose

Load with [guardrails](../build/guardrails.md) when the repo is a Flutter (`pubspec.yaml`), SwiftUI (`*.xcodeproj`) or Jetpack Compose (`build.gradle*`) project. Web DOM tools (`dom_probe`) and the JS/TS `static_audit` rules do not apply; audit at Tier 1 from source, or at Tier 2 with the project's existing test runner (Flutter semantics tests, XCTest UI, Compose semantics tests) when present.

## 1. Semantics labels and roles

- **Flutter.** Wrap custom or icon-only interactive widgets in `Semantics(label: ..., button: true)` (or set `tooltip` on `IconButton`) and use `ExcludeSemantics` for purely decorative elements [P35].
  Why: custom `GestureDetector` widgets have no screen-reader name or role by default.
  Check: `manual:search for GestureDetector, InkWell and IconButton without a tooltip or Semantics label`
- **SwiftUI.** Provide `.accessibilityLabel(...)` on icon-only controls, `.accessibilityAddTraits(...)` for custom interactive views, and `.accessibilityHidden(true)` on decorative icons [P01].
  Why: VoiceOver otherwise reads SF Symbol names or skips custom tap targets.
  Check: `manual:search for Button, Image(systemName:) and onTapGesture without .accessibilityLabel`
- **Jetpack Compose.** Supply `contentDescription` on meaningful `Icon` and `Image` composables (`null` only when decorative) and set `Modifier.semantics { ... }` (`role`, `stateDescription`) on custom clickable surfaces [P14].
  Why: TalkBack cannot announce unlabelled icons or custom toggle states.
  Check: `manual:search for clickable and Icon calls with a missing or generic contentDescription`

## 2. Directionality and layout direction

- **Flutter.** Use `EdgeInsetsDirectional`, `AlignmentDirectional`, `Positioned.directional` and `TextAlign.start`/`end`; verify that `Directionality` follows the active locale [P35].
  Why: physical `EdgeInsets.only(left: ...)` breaks mirroring in RTL locales.
  Check: `manual:search for EdgeInsets.only(left/right), Alignment.centerLeft/Right and hard-coded TextAlign.left`
- **SwiftUI.** Use `.leading` and `.trailing` (never hard-coded left/right offsets) and honor `\.layoutDirection`; flip directional SF Symbols with `.flipsForRightToLeftLayoutDirection(true)` only when the symbol does not mirror on its own [P04].
  Why: physical edges and unmirrored chevrons confuse RTL navigation.
  Check: `manual:inspect custom alignments and directional icons under .environment(\.layoutDirection, .rightToLeft)`
- **Jetpack Compose.** Use `padding(start = ..., end = ...)` and `Alignment.CenterStart`/`CenterEnd`, and read `LocalLayoutDirection` when drawing custom directional paths [P11].
  Why: physical offsets ignore the Android RTL layout direction.
  Check: `manual:search for absolutePadding or physical left/right offsets in custom layouts`

## 3. Touch target sizes

- **Platform minimums.** Keep interactive targets at least 48×48 logical px in Flutter (`kMinInteractiveDimension`) [P35], 44×44 pt in SwiftUI (`.frame(minWidth: 44, minHeight: 44)` with `.contentShape(Rectangle())`) [P01], and 48×48 dp in Compose (Material 3 components apply `Modifier.minimumInteractiveComponentSize()` when clickable; add it to custom controls) [P13], [P34].
  Why: undersized controls cause frequent mis-taps on touchscreens.
  Check: `manual:inspect custom icon buttons and hit areas for the 44 pt (iOS) or 48 dp (Android) minimum`

## 4. Text scaling

- **Respect the OS text scale.** Never clamp Flutter's `MediaQuery.textScalerOf(context)` to `1.0` [P35]. In SwiftUI, use Dynamic Type text styles (`.body`, `.headline`) or `@ScaledMetric` rather than fixed point sizes [P01]. In Compose, size text in `sp` (never `dp`) and avoid fixed container heights around text [P14].
  Why: fixed sizes and heights lock out users who enlarge system text and clip tall Arabic script.
  Check: `manual:search for TextScaler.noScaling, fixed SwiftUI font sizes, dp font sizes or fixed text-box heights`
