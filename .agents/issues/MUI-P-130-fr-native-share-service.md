# MUI-P-130: Shared Native `MonokShareService` (Swift & Kotlin) Verified on Tahoe

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add 9th shared `MonokNativeCore` module (`MonokShareService.swift` + `MonokShareService.kt`) with pure request validation (`text`/`url`/`title`), URL safety checks (`http`/`https` only), iPad popover anchor support, and live Tahoe verification (`swift test`, `xcodebuild` Simulator, `kotlinc android-36 -Werror`, JDK 17 JVM smoke).
