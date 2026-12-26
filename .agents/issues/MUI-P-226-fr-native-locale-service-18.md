# MUI-P-226: 18th Shared Native Module — MonokLocaleService (18/18 Parity, Tahoe Verified)

- **ID**: `MUI-P-226`
- **Type**: `fr`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Added the 18th shared `MonokNativeCore` module (`MonokLocaleService.{swift,kt}`) exposing BCP-47 `languageTag`, `languageCode`, `regionCode`, `isRTL`, `uses24HourClock`, and `currencyCode`, verified live on macOS Tahoe (`swift test` 19/19, Simulator `BUILD SUCCEEDED`, `kotlinc android-36 -Werror`, JDK 17 JVM assertions), and wired **18/18** parity across `@monok-ui/rn-native` and all 5 UTS files.
