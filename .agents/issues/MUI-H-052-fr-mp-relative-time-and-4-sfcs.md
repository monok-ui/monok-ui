# MUI-H-052: MP `relative-time` & 50 Easycom SFCs Milestone

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added pure zero-DOM ES2022 `packages/mp/src/relative-time.ts` exporting `formatMpRelativeTime()` (safe fallback when `Intl.RelativeTimeFormat` is absent in WeChat Mini-Program runtimes, supporting `en-US`, `zh-CN`, and `ar`, with unit rounding promotion and `just now` / `yesterday` / `tomorrow` natural forms).
- Exported `relative-time` from `packages/mp/src/index.ts` and added `./relative-time` subpath export in `packages/mp/package.json`.
- Added 3 unit tests in `packages/mp/src/mp.test.ts` (**19/19 passing tests**, exceeding `>= 18`).
- Added 4 Vue 3 easycom SFC templates under `packages/mp/sfc/` (**50 SFCs total**):
  - `mk-activity-item.vue`
  - `mk-relative-time.vue` (consuming `@monok-ui/mp/relative-time`, using `formatStyle` prop to avoid colliding with Vue `:style`)
  - `mk-avatar.vue`
  - `mk-load-spinner.vue`

## Verification
- `pnpm --filter @monok-ui/mp run build` passed.
- `pnpm --filter @monok-ui/mp run test` passed (**19/19 tests**).
- Static scan confirmed zero `window`/`document`/`HTMLElement` references in `packages/mp/src/*.ts`.
