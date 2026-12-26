# MUI-P-201: 15th Shared Native Module — MonokOrientationService (Swift + Kotlin + 15/15 Parity)

- **ID**: `MUI-P-201`
- **Type**: `fr`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Added the 15th shared `MonokNativeCore` module (`MonokOrientationService.{swift,kt}`) mapping semantic orientation locks (`unlocked`, `portrait`, `portraitUpsideDown`, `landscape`, `landscapeLeft`, `landscapeRight`, `all`) to iOS `UIInterfaceOrientationMask` and Android `ActivityInfo.SCREEN_ORIENTATION_*`, with live Tahoe verification (`swift test` 16/16, Simulator `BUILD SUCCEEDED`, `kotlinc android-36 -Werror`, JDK 17 JVM assertions) and **15/15** parity across `@monok-ui/rn-native` and all 5 UTS files.
