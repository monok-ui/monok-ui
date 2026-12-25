# MUI-H-042: MP Pagination Model & 4 Easycom SFCs

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added pure zero-DOM ES2022 `packages/mp/src/pagination.ts` (`createMpPaginationModel`): exposes `total`, `pageSize`, `page`, `pageCount`, `offset`, `hasPrev`, `hasNext`, `rangeLabel`, `getSnapshot()`, `subscribe()`, `next()`, `prev()`, `goTo(p)`, `setTotal(t)`, and `setPageSize(size)` with zero `window`/`document`/`HTMLElement` references.
- Exported `./pagination` from `packages/mp/src/index.ts` and `packages/mp/package.json`.
- Added unit tests for `createMpPaginationModel` in `packages/mp/src/mp.test.ts` (**13/13 tests passing**).
- Added 4 Vue 3 easycom SFC templates under `packages/mp/sfc/` (**38 → 42 total SFCs**):
  - `mk-meter.vue` (WHATWG `<meter>` gauge regions & `role="meter"` ARIA)
  - `mk-toolbar.vue` (`role="toolbar"`, `orientation`, `toggleMode="none|single|multiple"`)
  - `mk-pagination.vue` (`role="navigation"`, `rangeLabel`, clamped prev/next controls)
  - `mk-reorder-row.vue` (WCAG 2.5.7 single-pointer Move Up / Move Down row alternative)

## Verification
- `pnpm --filter @monok-ui/mp run build` passed.
- `pnpm --filter @monok-ui/mp run test` passed (**13/13 tests**).
- Zero `window`/`document`/`HTMLElement` matches across `packages/mp/src/*.ts`.
