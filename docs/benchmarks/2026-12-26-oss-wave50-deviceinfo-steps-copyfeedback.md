# OSS Wave 50 Benchmark — DeviceInfo, Steps Progress & CopyFeedback

Date: `2026-12-26`  
Owner: `parent`  
Issue: `MUI-P-255`

## Primary Sources Studied

1. **Expo Device (`expo-device`) Native APIs**
   - **iOS (`Swift`)**: `#if targetEnvironment(simulator)` detects simulator reliably at compile time; `UIDevice.current.userInterfaceIdiom` maps cleanly to semantic `phone | tablet | desktop | tv | unknown` (guarded with `#if canImport(UIKit) && !os(macOS)` so macOS `swift test` compiles warning-free).
   - **Android (`Kotlin`)**: Inspects `Build.FINGERPRINT`, `Build.MODEL`, `Build.MANUFACTURER`, and `Build.HARDWARE` (pure JVM-testable helper) to classify emulators without extra permissions or AndroidX/Play Core deps.
2. **`@zag-js/steps` & `@zag-js/clipboard`**
   - `@zag-js/steps`: models linear/non-linear multi-step progress (`count`, `step`, `percent`, `hasNextStep`, `hasPrevStep`, `isCompleted`, `NEXT`, `PREV`, `GO_TO`, `RESET`) decoupled from form validation logic.
   - `@zag-js/clipboard`: models copy feedback lifecycle (`idle -> copied | error`) with injectable `now()` timeout recovery (`3000ms` default) and `onCopy` callback.

## Wave 50 Decisions

| Track | Artifact | Notes |
| :--- | :--- | :--- |
| Native #23 | `MonokDeviceInfoService.{swift,kt}` | `brand`, `model`, `osName`, `osVersion`, `isEmulator`, `formFactor` (`mp-weixin`: `uni.getDeviceInfo()`) |
| Core #103–104 | `copy-feedback.ts`, `steps-progress.ts` | Zero-DOM ES2022 `createStoreMachine`, finite guards, injectable clock |
| Adapters `wave50` | React/Vue/Angular (`68` standalone) + `wave50.css` (`42` CSS) | `'use client'`, zero `backdrop-filter`, logical CSS, `forced-colors: active` |
| Community #22 | `@community/quota-banner` | API/storage usage warning banner with upgrade action, SHA-256 verified |
