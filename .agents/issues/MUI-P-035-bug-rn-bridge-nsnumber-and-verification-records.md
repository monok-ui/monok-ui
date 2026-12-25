# MUI-P-035: Fix Expo bridge NSNumber anchor casting, expose Alert/DatePicker helpers & publish Tahoe verification records

- **Type**: bug
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Auditing `native/bridges/rn-native/ios/MonokRnNativeModule.swift` caught a real Swift bridge bug:
- `dict["x"] as? Double` returns `nil` when JS passes integer popover anchor coordinates (`0`, `120`), silently disabling iPad popover anchoring. Use `(dict["x"] as? NSNumber)?.doubleValue`.
- Expose `presentAlert` and `clampDateIso` across both iOS and Android Expo Modules bridges.
- Publish truthful, SHA-256-grounded `VerificationRecord` JSON files for `swift-ios-core` and `kotlin-android-core` under `registry/verifications/`.
