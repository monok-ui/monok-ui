# MUI-H-047: MP TagInput Model & 42 -> 46 Easycom SFCs

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added pure zero-DOM ES2022 `packages/mp/src/tag-input.ts` (`createMpTagInputModel`: `tags`, `count`, `maxTags`, `atLimit`, `add(raw)`, `addMany(text)`, `remove(tag)`, `removeLast()`, `clear()`, case-insensitive dedupe, custom delimiters, `allowDuplicates`, `getSnapshot()`, `subscribe()`) with zero `window`/`document`/`HTMLElement` references.
- Exported `./tag-input` in `packages/mp/package.json` and re-exported from `packages/mp/src/index.ts`.
- Added 3 unit tests in `packages/mp/src/mp.test.ts` (**16/16 passing tests**, meeting `>= 15`).
- Added 4 Vue 3 easycom SFC templates under `packages/mp/sfc/` (**46 total SFCs**):
  - `mk-breadcrumbs.vue`
  - `mk-tag-input.vue`
  - `mk-fieldset.vue`
  - `mk-chip.vue`

## Verification
- `pnpm --filter @monok-ui/mp run build` passed.
- `pnpm --filter @monok-ui/mp run test` passed (**16/16 tests**).
- Static scan confirmed zero `window`/`document`/`HTMLElement` in `packages/mp/src/*.ts`.
