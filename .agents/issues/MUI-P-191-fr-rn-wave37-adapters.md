# MUI-P-191: React Native Wave 37 adapters (Callout, DataList, OfflineBanner, ProgressMeterRow)

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `packages/react-native/src/wave37.tsx` (`Callout`, `DataList`, `OfflineBanner`, `ProgressMeterRow`) using RTL-safe `borderStartWidth`, `accessibilityRole`/`accessibilityLiveRegion`, and `tabular-nums`, growing `react-native/ios` registry targets (`41 -> 43`), with SSR conformance test `goal-w37-rn-wave37.test.ts`.
