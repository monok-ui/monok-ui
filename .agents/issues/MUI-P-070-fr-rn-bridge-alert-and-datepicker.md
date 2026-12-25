# MUI-P-070: Expose `presentDatePicker` & Typed `Alert`/`DatePicker` Helpers on RN Native Bridge

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Expose `presentDatePicker` in both `MonokRnNativeModule.swift` and `MonokRnNativeModule.kt` (matching our fixed `.date`/`.time`/`.datetime` Swift/Kotlin services), and add typed `presentNativeAlert` and `presentNativeDatePicker` JS helpers with non-throwing fallback to `@monok-ui/rn-native`.
