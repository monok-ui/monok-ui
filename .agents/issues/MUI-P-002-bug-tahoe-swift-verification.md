# MUI-P-002: Verify and fix MonokNativeCore Swift Package on live macOS Tahoe (Swift 6.3 / Xcode 26.6)

- **Type**: bug
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`native/ios/Sources/MonokNativeCore` was authored on Windows without live Swift/Xcode compilation. Now that macOS Tahoe (`Xcode 26.6`, `Swift 6.3.3`) is online, we must compile, add real unit tests, catch any Swift 6 strict concurrency / UIKit / iOS Simulator SDK issues, and verify `MonokNativeCore` cleanly.

## Plan / Scope

- Add `Tests/MonokNativeCoreTests/` testing `MonokThemePayload` hex parsing, `MonokActionSheetService` `presentationId` / `allowInteractiveDismiss` lifecycle, and `MonokHapticsService` API surface.
- Sync `native/ios` persistently to `~/Projects/monok-ui-native` on Tahoe VM (per `tahoe-macos-vm` skill).
- Run `swift build`, `swift test`, and `xcodebuild -scheme MonokNativeCore -destination 'generic/platform=iOS Simulator' build`.
- Fix any compiler errors/warnings in `native/ios/**` and sync fixes back to `D:\Creative\monok-ui\native\ios`.

## Verification

- Clean `swift build`, `swift test`, and iOS Simulator SDK build logs recorded in closing summary.
