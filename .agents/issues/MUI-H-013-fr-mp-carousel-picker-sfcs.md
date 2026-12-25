# MUI-H-013: Add MP carousel & picker models and five Vue 3 easycom SFCs

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`@monok-ui/mp` provides pure zero-DOM ES2022 state helpers and Vue 3 easycom SFC templates for uni-app and Mini-Programs. Adding carousel swipe/loop logic, multi-column independent and cascading wheel-picker state, and 5 common mobile SFC templates broadens coverage cleanly with zero DOM dependencies.

## Changes Shipped

- Added `packages/mp/src/carousel.ts` (`createCarouselModel` and `getCarouselIndicators`: `next`, `prev`, `goTo`, `setCount`, `setLoop`, `resolveSwipeRelease`, loop wrap vs. boundary clamping, indicator metadata).
- Added `packages/mp/src/picker.ts` (`createPickerModel`: independent multi-column and cascading dependent tree wheel-picker state, disabled option skipping, downstream column reset on parent change, `setColumnIndex`, `setIndices`, `setValues`, `getSelectedTuples`, `confirm`, `reset`).
- Exported both from `packages/mp/src/index.ts` and `packages/mp/package.json` (`./carousel`, `./picker`).
- Added 5 Vue 3 easycom SFC templates under `packages/mp/sfc/`: `mk-timeline.vue`, `mk-tag.vue`, `mk-stepper.vue`, `mk-fab.vue`, and `mk-empty.vue`.
- Expanded `packages/mp/src/mp.test.ts` with unit tests for `CarouselModel` and `PickerModel` (7 tests total).

## Verification

- `pnpm --filter @monok-ui/mp run build` — exit 0 (`lib: ["ES2022"]`)
- `pnpm --filter @monok-ui/mp run test` — `Test Files 1 passed (1)`, `Tests 7 passed (7)` (6ms)
- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 111 boundary target(s).`
