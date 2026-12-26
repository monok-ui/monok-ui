# OSS Benchmark — Wave 39: Stopwatch, ShortcutRecorder & Screen Orientation

Date: `2026-12-26`
Issue: `MUI-P-200`

## 1. `expo-screen-orientation` → `MonokOrientationService.{swift,kt}` (15th Native Module)

- **Sources**:
  - [Expo ScreenOrientation](https://docs.expo.dev/versions/latest/sdk/screen-orientation/)
  - iOS `UIInterfaceOrientationMask` / `UIWindowScene.requestGeometryUpdate` (noting resizable iPad windows treat locks as preferences)
  - Android `Activity.requestedOrientation` / `ActivityInfo.SCREEN_ORIENTATION_*`
- **Design contract**:
  - Semantic lock enum: `unlocked`, `portrait`, `portrait_upside_down`, `landscape`, `landscape_left`, `landscape_right`, `all`.
  - Pure deterministic policy tracker (`currentLock`, `lastResult`, `isPortraitLocked`, `isLandscapeLocked`, `unlock()`, `reset()`) testable in `swift test` and JDK 17 JVM without UIKit/Activity.
  - Platform adapters map cleanly to iOS masks & Android constants; zero AndroidX, zero RN/UTS imports.

## 2. Stopwatch Lap Timer → `packages/core/src/machines/stopwatch.ts`

- **Benchmark**: Complement to existing `countdown.ts` (count-down vs count-up elapsed + lap splits).
- **Contract**:
  - Canonical `createStoreMachine` with injectable `now: () => number`.
  - `START`, `PAUSE`, `TOGGLE`, `TICK`, `LAP`, `RESET` events.
  - Computes immutable `elapsedMs` plus memoized `laps` array containing `{ index, totalMs, deltaMs }` without mutating history.

## 3. Shortcut Recorder → `packages/core/src/machines/shortcut-recorder.ts`

- **Benchmark**: Mantine `use-hotkeys` / Raycast / VS Code chord-capture UX.
- **Contract**:
  - Canonical `createStoreMachine` managing `idle` → `recording` → `idle` capture lifecycle.
  - Rejects modifier-only keypresses (`Control`, `Shift`, `Alt`, `Meta`) while keeping active capture open.
  - Normalizes canonical chord IDs (`Mod+Shift+K`), detects conflicts against `reservedBindings`, guards IME composition (`isComposing`), cancels on bare `Escape`, clears on bare `Backspace`/`Delete`.
  - Formats display strings for macOS (`⌘⇧K`) vs Windows/Linux (`Ctrl+Shift+K`).
