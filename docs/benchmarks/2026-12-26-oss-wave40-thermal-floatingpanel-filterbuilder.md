# OSS Benchmark — Wave 40: Thermal/Power Fallback, FloatingPanel & FilterBuilder

Date: `2026-12-26`
Issue: `MUI-P-205`

## 1. Power & Thermal Graded Fallback → `MonokDeviceStateService.{swift,kt}` (16th Native Module)

- **Sources**:
  - Apple `ProcessInfo.processInfo.isLowPowerModeEnabled` & `ProcessInfo.processInfo.thermalState` (`.nominal`, `.fair`, `.serious`, `.critical`)
  - Android API 29+ `PowerManager.isPowerSaveMode` & `PowerManager.currentThermalStatus` (`THERMAL_STATUS_NONE..SHUTDOWN`)
- **Why directly relevant to Monok UI**:
  - Powers Monok's graded visual fallback contract: under **Low Power Mode** or **serious/critical thermal pressure**, optical packs (`Liquid Glass`) can automatically disable blur (`shouldDisableOpticalBlur`) and motion systems can throttle springs (`shouldThrottleMotion`) without ever changing functional semantics.

## 2. Ark UI `FloatingPanel` → `packages/core/src/machines/floating-panel.ts`

- **Source**: [Ark UI Floating Panel](https://ark-ui.com/docs/components/floating-panel)
- **Contract**:
  - Bounds-clamped `{ x, y }` position and `{ width, height }` size with finite guards (`minWidth`, `minHeight`, `maxWidth`, `maxHeight`, optional `viewportWidth`/`viewportHeight`).
  - Stages: `default` ↔ `minimized` ↔ `maximized`, remembering pre-maximize/minimize geometry for clean restore.
  - Pure ES2022 zero-DOM `createStoreMachine`.

## 3. Composable Filter Pills Builder → `packages/core/src/machines/filter-builder.ts`

- **Sources**: Mantine `PillsInput` / `Pill` & ReUI/Shadcn filter builder patterns.
- **Contract**:
  - Structured rules `{ id, field, operator, value }` with `ADD_RULE`, `UPDATE_RULE`, `REMOVE_RULE`, `UNDO_REMOVE`, `CLEAR_ALL`.
  - Memoized `rules` array & safe `queryString` serialization for marketplace tables, logs, and issue trackers.
