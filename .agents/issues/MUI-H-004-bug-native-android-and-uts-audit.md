# MUI-H-004: Audit native Android Kotlin and uni-app UTS bridges

- **Type**: bug
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`native/android/**` and `native/bridges/uni-native/**` were authored without live Gradle/HBuilderX compilation checks. Audited all Kotlin and UTS files against `native/ios/Sources/MonokNativeCore/*.swift` and Monok's defensive-pattern invariants.

## Findings & Fixes Applied

1. **`MonokThemePayload.kt` — CSS `#RRGGBBAA` vs Android `#AARRGGBB` color order bug (Fixed)**:
   - `parseColorOrNull` previously passed 8-digit CSS RGBA strings straight to `Color.parseColor`, which expects ARGB (`#AARRGGBB`), corrupting alpha channels relative to `MonokThemePayload.parseHexRGBA` on iOS. Updated to expand `#RGB` -> `#FFRRGGBB`, `#RRGGBB` -> `#FFRRGGBB`, and reorder `#RRGGBBAA` -> `#AARRGGBB` inside a `try/catch (IllegalArgumentException)`.
   - Guarded `radiusCard` in `fromMap` against `NaN`/`Infinity`/negative values.
2. **`MonokActionSheetService.kt` — Present/dismiss thread & race defects (Fixed)**:
   - **Pre-UI-thread race**: `activePresentationId` was previously assigned inside `runOnUiThread`, allowing a rapid `dismiss()` or replacement `present()` to miss and resurrect a stale sheet. Now claims `activePresentationId` synchronously under `lock` and aborts `Runnable` if superseded or if the `Activity` finished/destroyed before execution.
   - **Background-thread `dismiss()`**: `dismiss()` previously called `dialog.dismiss()` directly on the caller's thread. Now dispatches onto `activity.runOnUiThread` (falling back to `mainHandler.post`).
   - **Stale callback leak & Back-key intent**: `setOnCancelListener` invoked `callbacks.onRequestClose` without checking `activePresentationId == request.presentationId`. Added lock-guarded lookup plus a `setOnKeyListener` for `KEYCODE_BACK` (`ACTION_UP`) so `allowInteractiveDismiss = false` still notifies JS of the blocked dismiss attempt.
   - **Dismiss phase parity & window teardown**: Restricted `onRequestClose` to non-programmatic reasons (matching iOS `MonokActionSheetService.swift`), replaced hardcoded `Color.parseColor("#...")` defaults with integer ARGB constants, guarded `radiusCard` against non-finite values, and wrapped `dialog.dismiss()` in `try/catch (IllegalArgumentException)`.
   - Used `Runnable { ... }` with `return@Runnable` for valid Kotlin labeled returns.
3. **`app-ios/index.uts` — Implicit enum shorthand & optional nullability (Fixed)**:
   - Verified all constructor/method labels match `native/ios/Sources/MonokNativeCore/*.swift` (`trigger(_:)`, `ActionSheetItem(id:label:style:disabled:)`, `MonokThemePayload(...)`, `ActionSheetRequest(presentationId:title:message:items:allowInteractiveDismiss:theme:anchor:)`, `ActionSheetCallbacks(...)`, `present(request:callbacks:)`, `dismiss(presentationId:reason:)`).
   - Replaced implicit `.programmatic` shorthand with explicit `SwiftActionSheetDismissReason.programmatic` import for reliable UTS compilation.
   - Passed `request.title ?? null` / `request.message ?? null` and added `mapDismissReason()` narrowing `reason.rawValue` to the strict `ActionSheetDismissReason` union.
4. **`app-android/index.uts` — Strict reason union & nullability (Fixed)**:
   - Added `mapDismissReason()` narrowing Kotlin `reason.wireName` to the UTS `ActionSheetDismissReason` union and passed `request.title ?? null` / `request.message ?? null`.

## Non-Blocking Notes (Documented, No Change Required)

- `MonokHapticsService.kt`: `HapticFeedbackConstants.FLAG_IGNORE_GLOBAL_SETTING` is deprecated on API 33+ (compiles on `compileSdk = 34`); acceptable until API 35 migration.
- `mp-weixin/index.uts`: `uni.showActionSheet` enforces a 6-item limit on WeChat Mini-Programs and uses `alertText` on older native `wx` APIs (uni-app bridges `title`).

## Verification

- Static line-by-line audit against `native/ios/Sources/MonokNativeCore/*.swift`.
- `kotlinc` / Gradle / HBuilderX are not installed in this Windows environment; native Android/UTS compilation remains pending CI/SDK verification.
- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 79 boundary target(s).`
