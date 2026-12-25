# MUI-P-020: Add deep runtime conformance tests for Angular Wave 4 Signals & RN Wave 4 ActionSheet/Widgets

- **Type**: chore
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`goal-w4-conformance.test.ts` checked Angular/RN Wave 4 exports, but runtime behavior tests are needed to prove:
- Angular `MkSliderComponent` CVA `writeValue` / `onKeyDown` / `setDisabledState`, `MkAccordionComponent`, `MkSelectComponent`, `MkNumberInputComponent`, `MkAlertDialogComponent`, `MkProgressComponent`, `MkRatingComponent`.
- React Native `ActionSheet` calls `nativePresenter` when available and falls back cleanly to `<PortalHost>` Sculpted Solid bottom-sheet when unavailable or returning `false`.
- React Native `Progress`, `Rating`, `NumberInput`, `Price`, `CountDown` render with custom headless RN primitives.
