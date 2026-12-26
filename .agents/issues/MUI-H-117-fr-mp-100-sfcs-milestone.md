# MUI-H-117: `@monok-ui/mp` 39 -> 41 zero-DOM modules & 98 -> 102 easycom SFCs century milestone

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added 2 pure zero-DOM ES2022 runtime modules (`packages/mp/src/sticky-header.ts` and `packages/mp/src/batch-select.ts`) and 4 Vue 3 `easycom` SFC templates under `packages/mp/sfc/` (`mk-sticky-header.vue`, `mk-stepper-nav.vue`, `mk-pricing-comparison-row.vue`, `mk-incident-timeline-row.vue`), crossing the **100+ easycom SFCs century milestone** (102 total) and **41 zero-DOM modules**. Exported both modules in `packages/mp/src/index.ts` and `packages/mp/package.json`, and added 8 unit tests in `packages/mp/src/mp.test.ts` (111 passed).

## Key Behaviors
- `sticky-header.ts`: `resolveMpStickyElevation` and `createMpStickyHeaderModel` with asymmetric scroll hysteresis (`enterPx` default `16`, `exitPx` default `8`, clamped `<= enterPx`), finite non-negative guards, and subscription cleanup.
- `batch-select.ts`: `createMpBatchSelectModel` supporting toggle, Shift-range selection, select-all, clear, disabled item skipping, stale ID pruning on `setItems`, and a memoized frozen `selectedIds` array reference.
- Zero `window`, `document`, or `HTMLElement` globals across all 41 modules in `packages/mp/src/`.
