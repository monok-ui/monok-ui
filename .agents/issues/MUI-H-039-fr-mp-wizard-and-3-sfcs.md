# MUI-H-039: `@monok-ui/mp` `wizard` Model & 3 Easycom Vue 3 SFCs

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added pure zero-DOM ES2022 `packages/mp/src/wizard.ts` exporting `createMpWizardModel` with step validation gating (`validateStep`), disabled step skipping (`next`, `prev`, and initial step resolution), linear jump guarding (`linear`), `progressPercent`, `setError` / `clearError`, subscriptions, completion callback, and `reset()`.
- Exported `./wizard` from `packages/mp/src/index.ts` and `packages/mp/package.json`.
- Added 3 easycom Vue 3 SFC templates under `packages/mp/sfc/` (**38 total SFCs**):
  - `mk-pull-hint.vue`
  - `mk-load-more.vue`
  - `mk-empty-card.vue`
- Added unit tests in `packages/mp/src/mp.test.ts` covering validation gating, disabled step skipping, linear jump guarding, `progressPercent`, completion, `reset()`, and initial disabled step resolution (**12/12 tests**).

## Verification
- `pnpm --filter @monok-ui/mp run build` passed.
- `pnpm --filter @monok-ui/mp run test` passed (**12/12 tests**).
- Zero DOM globals (`window`, `document`, `HTMLElement`) confirmed in `packages/mp/src/*.ts`.
