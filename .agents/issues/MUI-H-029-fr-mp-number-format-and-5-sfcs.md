# MUI-H-029: `@monok-ui/mp` `number-format` Utility & 5 Easycom Vue 3 SFCs

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added pure zero-DOM ES2022 `packages/mp/src/number-format.ts` exporting `formatCurrency`, `formatCompactNumber`, and `clampStepValue` with pure-JS fallbacks when `Intl` is unavailable or throws.
- Exported `./number-format` from `packages/mp/src/index.ts` and `packages/mp/package.json`.
- Added 5 easycom Vue 3 SFC templates under `packages/mp/sfc/` (**30 total SFCs**):
  - `mk-editable.vue`
  - `mk-live-region.vue`
  - `mk-skeleton.vue`
  - `mk-divider.vue`
  - `mk-collapse-item.vue`
- Added unit tests in `packages/mp/src/mp.test.ts` covering `Intl` paths, `vi.stubGlobal('Intl', undefined)` fallbacks, and `clampStepValue` precision/edge cases.

## Verification
- `pnpm --filter @monok-ui/mp run build` passed.
- `pnpm --filter @monok-ui/mp run test` passed (**10/10 tests**).
