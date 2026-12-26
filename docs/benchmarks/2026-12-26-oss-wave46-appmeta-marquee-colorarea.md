# OSS Wave 46 Benchmark — App Metadata, Marquee & 2D ColorArea

Date: `2026-12-26`  
Owner: `parent`  
Issue: `MUI-P-235`

## Primary Sources Studied

1. **Zag.js / Ark UI (`@zag-js/marquee`, `@zag-js/color-picker`)**
   - `@zag-js/marquee`: separates continuous track playback state (`playing` / `paused`), `pauseOnHover`, `reverse`, `direction`, and reduced-motion compliance cleanly from CSS keyframe execution so frameworks only toggle semantic `data-state` / `data-paused` attributes.
   - `@zag-js/color-picker` (ColorArea): models 2D pointer and keyboard scrubbing with clamped normalized coordinates `x, y ∈ [0, 1]`, discrete coarse step (`Shift+Arrow` → `0.1`), fine step (`0.01`), `Home`/`End` boundary jumps, and RTL horizontal arrow mirroring — keeping hue/saturation/brightness conversion orthogonal to the interaction machine.
2. **Expo Application (`expo-application`) & Native Store Review Constraints**
   - `expo-application` maps `nativeApplicationVersion` / `nativeBuildVersion` directly to standard OS APIs with zero extra SDK dependencies:
     - **iOS (`CFBundleShortVersionString`, `CFBundleVersion`, `bundleIdentifier`)** via `Bundle.main`.
     - **Android (`versionName`, `longVersionCode` guarded at API 28 `Build.VERSION_CODES.P` vs deprecated `versionCode`, `packageName`)** via `PackageManager.getPackageInfo`.
   - **`expo-store-review` architectural rejection for `MonokNativeCore`**: Android in-app review requires `com.google.android.play:review` (Play Core external SDK), which violates `MonokNativeCore`'s pure-platform / zero-third-party-SDK rule. Therefore Wave 46 selects **`MonokAppMetaService`** as the **20th Shared Native Module milestone** (100% pure stdlib Swift/Kotlin).

## Wave 46 Decisions

| Track | Artifact | Design Notes |
| :--- | :--- | :--- |
| Native 20th milestone | `MonokAppMetaService.{swift,kt}` | `appVersion`, `buildNumber`, `bundleOrPackageId`, `installChannel`, `isDebugBuild`, pure `compareSemver(a, b)` helper (zero external deps, API 28+ guard on Android) |
| Core (`94 → 96` subpaths) | `marquee.ts`, `color-area.ts` | Zero-DOM ES2022 `createStoreMachine`, `Number.isFinite` clamping, RTL arrow mirroring in `color-area`, reduced-motion pause guard in `marquee` |
| Adapters `wave45` | React, Vue, Angular (`60` standalone milestone!) + `Sculpted Solid wave45.css` (`38` CSS) | `'use client'`, zero physical inline styles, `isImeComposing` where applicable, `ngOnDestroy` on Angular, zero `backdrop-filter`, `forced-colors: active` |
| Community template #18 | `@community/session-device-row` | Zero-core-coupling active session row with device/OS, location, last active timestamp, `Current` badge, `Sign out` trigger, SHA-256 verified |
