# MUI-P-082: `monok stats [--json]` CLI Marketplace Summary Command

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Verification
- Added `getRegistryStats()` & `monok stats [--registry <dir>] [--json]` in `packages/cli/src/{commands,bin}.ts`.
- Verified live output: `95 artifacts, 221 target impls, 3 community templates`; `cli.test.ts` **10/10 PASS**.
