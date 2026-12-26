# Monok UI — Expo / React Native Starter Blueprint

Minimal copy-ready starter showing how `@monok-ui/react-native` integrates with Expo (New Architecture / Fabric enabled) with optional `@monok-ui/rn-native` native services (`MonokNativeCore` Swift/Kotlin).

## Quick Start

1. Copy these files into a fresh Expo workspace (or install packages inside this directory).
2. Run `pnpm exec monok doctor` to verify `monok.json` and registry integrity.
3. For JS-only testing (Expo Go), omit `@monok-ui/rn-native` — haptics and ActionSheet gracefully fall back without crashing.
4. For native `UIAlertController` / `UIDatePicker` / `UIActivityViewController` Share / `Haptics` (`requiresNativeRebuild: true`), run `npx expo prebuild` and build via Xcode or Gradle.
5. `@monok-ui/rn-native` exposes safe non-throwing helpers across all **21** `MonokNativeCore` modules (`presentNativeActionSheet`, `presentNativeAlert`, `presentNativeDatePicker`, `presentNativeShare`, `createNativeClipboardService`, `createNativeBiometricService`, `openSafeExternalUrl`, `getNativeNetworkSnapshot`, `createNativeKeepAwakeService`, `createNativeOrientationService`, `getNativeDevicePowerThermalSnapshot`, `createNativeBrightnessService`, `getNativeLocaleSnapshot`, `createNativeScreenSecurityService`, `getNativeAppMetaSnapshot`, `getNativeBatterySnapshot`, `createHapticsService`), and `@monok-ui/react-native` ships `Wizard`, `Meter`, `Breadcrumbs`, `PasswordStrengthMeter`, `Editable`, `LiveRegion`, `wave37` (`Callout`, `DataList`, `OfflineBanner`, `ProgressMeterRow`), and `wave42` (`StopwatchReadout`, `IdleWarningBanner`, `TicketBoostBar`).
