# MUI-P-193: 14th Shared Native Module — MonokKeepAwakeService (Swift + Kotlin)

- **ID**: `MUI-P-193`
- **Type**: `fr`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Added the 14th shared `MonokNativeCore` module (`MonokKeepAwakeService.{swift,kt}`) implementing a thread-safe, tag-based ref-counted screen wake lease (`activate(tag)`, `deactivate(tag)`, `releaseAll()`, `snapshot()`), eliminating the multi-screen race where an unmounting screen clears `isIdleTimerDisabled` or `FLAG_KEEP_SCREEN_ON` while another screen still requires the display awake.

## Artifacts

- [MonokKeepAwakeService.swift](file:///D:/Creative/monok-ui/native/ios/Sources/MonokNativeCore/MonokKeepAwakeService.swift)
- [MonokKeepAwakeService.kt](file:///D:/Creative/monok-ui/native/android/src/main/kotlin/monok/core/MonokKeepAwakeService.kt)
- Live Tahoe verification (`swift test`, iOS Simulator `xcodebuild`, `kotlinc android-36 -Werror`, JDK 17 JVM smoke) + SHA-256 verification JSON updates.
