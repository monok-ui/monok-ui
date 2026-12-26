# MUI-H-153: MP Wave 52 (`input-group`, `spinner` — 55 Modules, 130 Easycom SFCs)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave52
- **Created:** 2026-12-26

## Scope
Add 2 pure zero-DOM ES2022 modules to `packages/mp/src/` (`53 -> 55` non-test `src/*.ts` files), exported from `packages/mp/src/index.ts` and `packages/mp/package.json`:
- `input-group.ts` (zero-DOM pure helper/FSM matching `packages/core/src/machines/input-group.ts`).
- `spinner.ts` (zero-DOM pure helper/state reducer matching `packages/core/src/machines/spinner.ts` delay/phase logic).

Add 4 easycom Vue 3 SFCs under `packages/mp/sfc/` (`126 -> 130` SFC milestone):
- `mk-input-group.vue`
- `mk-spinner.vue`
- `mk-retry-after-banner.vue`
- `mk-shell-snippet-block.vue`

Add unit tests in `packages/mp/src/mp.test.ts`.
