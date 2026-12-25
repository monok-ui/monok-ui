# MUI-P-058: Core Machines — `editable`, `live-announcer`, `scroll-area`

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Verification
- Added `packages/core/src/machines/{editable,live-announcer,scroll-area}.ts`, exported via `packages/core/src/index.ts` and `packages/core/package.json`.
- `pnpm --filter @monok-ui/core run build` passed.
