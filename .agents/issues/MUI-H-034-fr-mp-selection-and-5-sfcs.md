# MUI-H-034: `@monok-ui/mp` `selection` Model & 5 Easycom Vue 3 SFCs

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added pure zero-DOM ES2022 `packages/mp/src/selection.ts` exporting `createMpSelectionModel` supporting `single` / `multiple` modes, `toggle`, `toggleAll`, `selectAll`, `clear`, `isSelected`, `setKeys`, `setMode`, `subscribe`, `allSelected`, `someSelected`, `indeterminate`, and disabled key exclusion.
- Exported `./selection` from `packages/mp/src/index.ts` and `packages/mp/package.json`.
- Added 5 easycom Vue 3 SFC templates under `packages/mp/sfc/` (**35 total SFCs**):
  - `mk-error-summary.vue`
  - `mk-wizard.vue`
  - `mk-metric-tile.vue`
  - `mk-kbd.vue`
  - `mk-back-top.vue`
- Added unit tests in `packages/mp/src/mp.test.ts` covering initial disabled/unknown filtering, `toggle`, `toggleAll`, `clear`, subscriptions, `setKeys` pruning, and `single` mode (**11/11 tests**).

## Verification
- `pnpm --filter @monok-ui/mp run build` passed.
- `pnpm --filter @monok-ui/mp run test` passed (**11/11 tests**).
