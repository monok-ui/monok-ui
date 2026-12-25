# MUI-P-108: Refresh Stale SHA-256 Integrity Digests on Native Verification Records

- **Type**: `chore`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
After Waves 14–16 modified `MonokDatePickerService.swift`, `MonokDatePickerService.kt`, and `MonokThemePayload.kt` (verified live on Tahoe Swift 9/9 + Simulator and Kotlin JDK 17 26/26), recomputed deterministic directory SHA-256 `integrity` digests inside `registry/verifications/native-services.{swift-ios,kotlin-android}.json` and rebuilt `registry/index.json`.
