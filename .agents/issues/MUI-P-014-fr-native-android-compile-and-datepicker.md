# MUI-P-014: Live Tahoe Kotlin/Android compile check + Native DatePicker/Alert/Toast parity

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

1. `native/android/src/main/kotlin/monok/core/` has never been compiled against real Android SDK (`android.jar`). Tahoe has Temurin JDK 17 + `platforms;android-36`.
2. `native/android/` lacks `MonokAlertService.kt` and `MonokToastService.kt` parity with iOS `MonokNativeCore`.
3. Per `docs/NATIVE_ARCHITECTURE.md`, `DatePicker` / `WheelPicker` is the next shared data-driven native OS service contract after `Haptics` and `ActionSheet`.

## Plan / Scope

- Probe Kotlin/Gradle on Tahoe, sync `native/android/` to `~/Projects/monok-ui-native-android`, compile against `android.jar` (fixing any real compiler errors!).
- Add `MonokAlertService.kt`, `MonokToastService.kt`, and `MonokDatePickerService.{swift,kt}` (ISO-8601 date validation, min/max clamping, `presentationId` dismissal).
- Expand `MonokNativeCoreTests.swift` and re-run `swift test` + universal iOS Simulator `xcodebuild` on Tahoe.
