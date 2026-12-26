# OSS Wave 52 Benchmark — OS Accessibility Preferences, FocusScope & Selection ActionBar

Date: `2026-12-26`  
Owner: `parent`  
Issue: `MUI-P-262`

## Primary Sources Studied

1. **OS Accessibility APIs (Apple `UIAccessibility` / Android `AccessibilityManager`)**
   - **iOS (`Swift`)**: `UIAccessibility.isVoiceOverRunning`, `isReduceMotionEnabled`, `isBoldTextEnabled`, and `UIFontMetrics.default.scaledValue(for:)` Dynamic Type scale factor (guarded with `#if canImport(UIKit) && !os(watchOS)`).
   - **Android (`Kotlin`)**: `AccessibilityManager.isTouchExplorationEnabled`, `Settings.Global.ANIMATOR_DURATION_SCALE == 0f`, `Configuration.fontScale`, and API 31+ (`Build.VERSION_CODES.S`) `fontWeightAdjustment >= 300`.
2. **React Aria `FocusScope` Stack & Linear / Notion Bulk `ActionBar`**
   - Nested modals/drawers require a topmost-only focus-scope stack (`push`/`pop`/`restoreFocusId`) so parent focus traps never fight child overlays.
   - Multi-selection floating `ActionBar` auto-closes when `selectedCount === 0` and locks duplicate actions while `busyActionId !== null`.
