# MUI-H-127: `@monok-ui/mp` 43 -> 45 zero-DOM modules & 106 -> 110 easycom SFCs (`privacy-mask`, `step-queue`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added 2 pure zero-DOM ES2022 runtime modules (`packages/mp/src/privacy-mask.ts` and `packages/mp/src/step-queue.ts`) and 4 Vue 3 `easycom` SFC templates under `packages/mp/sfc/` (`mk-masked-value.vue`, `mk-queue-status.vue`, `mk-rollback-banner.vue`, `mk-billing-cycle-card.vue`), bringing totals to **45 zero-DOM modules** and **110 easycom SFCs**. Exported both modules in `packages/mp/src/index.ts` and `packages/mp/package.json`, and added 8 unit tests in `packages/mp/src/mp.test.ts` (127 total).

## Key Behaviors
- `privacy-mask.ts`: `maskMpLast4`, `maskMpEmail`, and `maskMpSecret` matching `MonokPrivacyMaskService` with Unicode code-point safety.
- `step-queue.ts`: `createMpStepQueueModel` FIFO queue controller (`completeActive`, `skipActive`, `failActive`, `reset`) with memoized frozen `items` arrays.
- Zero `window`, `document`, or `HTMLElement` globals across all 45 modules in `packages/mp/src/`.
