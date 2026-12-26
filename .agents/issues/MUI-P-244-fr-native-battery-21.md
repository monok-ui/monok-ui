# MUI-P-244 — 21st Shared Native Module: MonokBatteryService

- **Status**: closed
- **Type**: fr
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Added `MonokBatteryService.{swift,kt}` (21st shared `MonokNativeCore` module: `levelPercent`, `state`, `isCharging`, `isLowBattery <= 20%`) with 21/21 parity across Swift tests, Kotlin Android-36 `-Werror` + JVM smoke, `@monok-ui/rn-native`, and all 5 UTS files (`mp-weixin` via `uni.getBatteryInfoSync`).
