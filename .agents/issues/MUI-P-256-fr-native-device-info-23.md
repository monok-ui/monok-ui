# MUI-P-256 — 23rd Shared Native Module: MonokDeviceInfoService

- **Status**: closed
- **Type**: fr
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Added `MonokDeviceInfoService.{swift,kt}` (23rd shared `MonokNativeCore` module: `brand`, `model`, `osName`, `osVersion`, `isEmulator`, `formFactor`) with 23/23 parity across Swift tests, Kotlin Android-36 `-Werror` + JVM smoke, `@monok-ui/rn-native`, and all 5 UTS files (`mp-weixin` via `uni.getDeviceInfo()`).
