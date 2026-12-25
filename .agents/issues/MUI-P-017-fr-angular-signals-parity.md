# MUI-P-017: Upgrade Angular 17–19 Signals adapter parity (+8 components)

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`@monok-ui/angular` lagged behind React and Vue with only 6 components. Add Signals-based standalone components reusing `@monok-ui/core` and `@monok-ui/dom` with real `NG_VALUE_ACCESSOR` CVA on form controls.

## Plan / Scope

- Add `packages/angular/src/wave4.ts`: `MkAccordionComponent`, `MkSliderComponent`, `MkSelectComponent`, `MkNumberInputComponent`, `MkSegmentedControlComponent`, `MkAlertDialogComponent`, `MkProgressComponent`, `MkRatingComponent`.
- Export from `packages/angular/src/index.ts` and verify strict TS build + Angular adapter conformance test.
