# MUI-P-008: Expand MonokNativeCore with Alert & Simple Text Toast services (Tahoe verified)

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`docs/NATIVE_ARCHITECTURE.md` defines data-driven `Alert` and simple text `NativeToast` alongside `Haptics` and `ActionSheet` as 100% shareable inside `MonokNativeCore`.

## Plan / Scope

- Add `MonokAlertService.swift` (`.alert` style with `presentationId`, destructive/cancel actions, `MonokThemePayload` styling) and `MonokToastService.swift` (bounded simple-text native toast request model & queue helper).
- Expand `Tests/MonokNativeCoreTests/MonokNativeCoreTests.swift`.
- Sync to `~/Projects/monok-ui-native` on Tahoe VM and run `swift test` + `xcodebuild -destination 'generic/platform=iOS Simulator' build`.

## Verification

- Clean `swift test` and universal `arm64 + x86_64` iOS Simulator SDK build on Tahoe.
