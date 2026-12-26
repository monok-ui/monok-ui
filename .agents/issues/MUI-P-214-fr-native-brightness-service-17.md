# MUI-P-214: 17th Shared Native Module — MonokBrightnessService (17/17 Parity, Tahoe Verified)

- **ID**: `MUI-P-214`
- **Type**: `fr`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Added the 17th shared `MonokNativeCore` module (`MonokBrightnessService.{swift,kt}`) providing clamped `0.0..1.0` brightness overrides with saved-level restoration (ideal for boarding-pass/QR-ticket boost), verified live on macOS Tahoe (`swift test` 18/18, Simulator `BUILD SUCCEEDED`, `kotlinc android-36 -Werror`, JDK 17 JVM assertions), and wired **17/17** parity into `@monok-ui/rn-native` and all 5 UTS files.
