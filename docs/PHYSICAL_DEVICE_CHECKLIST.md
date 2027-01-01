# Physical Device, Simulator & DevTools Graduation Checklist

This checklist defines the exact evidence required to graduate a Monok UI target from **`experimental`** → **`preview`** → **`stable`** in `registry/verifications/*.json`.

## 1. iOS (Simulator & Physical iPhone/iPad)

- [ ] `swift test` passes in `native/ios` (currently verified: **9/9** on macOS Tahoe Swift 6.3.3, incl. DatePicker `.date`/`.time`/`.datetime` formatting).
- [ ] `xcodebuild` succeeds for `iphonesimulator` (`arm64` + `x86_64`).
- [ ] Physical iPhone Taptic Engine verification (`impactLight`, `impactMedium`, `selection`, `notificationSuccess/Warning/Error`).
- [ ] iPad `UIAlertController` popover anchoring verified with non-zero `anchorX`/`anchorY`/`anchorWidth`/`anchorHeight` (Expo `NSNumber` conversion).
- [ ] Interactive swipe-to-dismiss blocked cleanly when `allowInteractiveDismiss = false`.
- [ ] UIKit wheel `UIDatePicker` respects `minimumDate`, `maximumDate`, and Dark Mode tokens.
- [ ] VoiceOver focus order, Dynamic Type scaling, and RTL (`semanticContentAttribute`) pass without truncation.

## 2. Android (Host Emulator or Physical Device)

- [ ] `kotlinc -jvm-target 17 -Werror` compiles zero warnings against `android-36/android.jar`.
- [ ] `MonokNativeCoreJvmSmokeKt` passes pure JVM assertions (**26/26** verified on Tahoe JDK 17, incl. `toAndroidArgbHex` & TimePicker parsing).
- [ ] Gradle build succeeds with `@monok-ui/rn-native` Expo module linked.
- [ ] Physical device verification for `HapticFeedbackConstants` across API 26–36.
- [ ] Bottom-anchored `AlertDialog` and `KEYCODE_BACK` guard verified when `allowInteractiveDismiss = false`.
- [ ] TalkBack announcements, edge-to-edge system bar insets, and `fontScale = 1.3` verified.

## 3. uni-app & Mini-Programs (HBuilderX + WeChat DevTools — paused)

uni-app is put off under [independent styles and feature components](../.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md). These checks apply only if uni-app returns.

- [ ] HBuilderX UTS compilation succeeds for `utssdk/app-ios/index.uts` and `utssdk/app-android/index.uts`.
- [ ] WeChat Mini-Program DevTools loads `design-packs/sculpted-solid/dist/mp/index.wxss` with zero WXSS selector warnings and preserved `px` sizing.
- [ ] Single active `<page-container>` verified via `OverlayHost` when opening nested sheets/action sheets.
- [ ] Real iOS & Android WeChat WebView scroll-lock, keyboard avoidance, and `uni.vibrateShort` fallback verified.
- [ ] `easycom` auto-resolution verified for all `mk-*` SFCs under `packages/mp/sfc/`.

## 4. Web Accessibility & Cross-Browser Matrix

- [ ] Zero `backdrop-filter` in `Sculpted Solid`, `Editorial`, and `website/`.
- [ ] `@supports not (backdrop-filter: blur(1px))` and `prefers-reduced-transparency: reduce` verified on `Liquid Glass`.
- [ ] Live `dir="rtl"` visual pass in `examples/flagship-app.html` (arrows, drawers, toasts, avatar overlaps, warning bars).
- [ ] Windows High Contrast Mode (`forced-colors: active`) tested in Edge/Chrome DevTools Rendering emulation.
- [ ] CJK IME composition (`isComposing` / `keyCode === 229`) verified on `Input`, `PinInput`, `Combobox`, `CommandPalette`, `PromptComposer`, and `OverlayManager`.
