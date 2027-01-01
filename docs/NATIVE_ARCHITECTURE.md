# Shared Native Services & Platform Boundaries

Monok UI separates **data-driven OS services and system presenters** (shared in pure Swift and Kotlin inside `MonokNativeCore`) from **arbitrary-children overlay containers** (owned by each platform's rendering tree). Works may also add their own prefixed Swift/Kotlin native views for React Native when built-in views cannot reach the look or speed.

## Repository layout

```text
native/
  ios/Sources/MonokNativeCore/       Pure Swift (UIKit / SwiftUI), zero RN imports
  android/src/main/kotlin/monok/     Pure Kotlin (Android View), zero RN imports
  bridges/rn-native/                 @monok-ui/rn-native (Expo Modules API)
  manifest.json                      @monok/native-services manifest
```

Visual works never bundle private copies of `MonokNativeCore`. They declare optional capability requirements and degrade gracefully when native modules are omitted.

## Sharing boundary

| Category | Owner | Examples |
| --- | --- | --- |
| Data-driven OS services & system presenters | Shared Swift/Kotlin `MonokNativeCore` via `@monok-ui/rn-native` | Haptics, Alert, ActionSheet, Toast, DatePicker, WheelPicker, MediaPreview, Share, Clipboard, Biometric, Safe Linking, Network, KeepAwake, Orientation, DeviceState, Brightness, Locale, ScreenSecurity, AppMeta, Battery, DeviceInfo, Accessibility, Keyboard insets, PermissionStatus, Contrast, DateFormat, PrivacyMask, Duration, ThemePayload |
| Arbitrary-children containers | Platform rendering tree | `Sheet`, `Dialog`, `Popover`, `DropdownMenu` |
| Inline custom native views | Owning work (`native/{ios,android}/`, prefixed `Monok<Prefix>*`) | Custom shaders, blur, or high-speed views for React Native |

See [`native/manifest.json`](../native/manifest.json) for the exact module list and fallback notes.

## Protocol rules

1. **Three-phase controlled dismissal**: distinguish `requestClose`, `willDismiss`, and `didDismiss` with a `presentationId`. Disable interactive OS dismiss while controlled dismissal blocks closing.
2. **Graded fallback**: visual, motion, and performance features degrade automatically when unsupported; functional and controlled-dismiss semantics never downgrade silently.
3. **Single native service ownership**: install `@monok-ui/rn-native` once at the app level; install Swift/Kotlin source files via `monok add native-services`.
4. **UI-thread gestures**: continuous gesture drag stays on the UI thread; `@monok-ui/core` receives discrete lifecycle events only.

## Verification

Native Swift/Kotlin verification runs on macOS Tahoe (`Xcode`, `swift test`, `kotlinc`, Android SDK). See [PHYSICAL_DEVICE_CHECKLIST.md](./PHYSICAL_DEVICE_CHECKLIST.md) for required device sign-off before marking targets `stable`.
