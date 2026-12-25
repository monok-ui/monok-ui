# MUI-P-031: Add Transfer, Mentions & UTC DateRange presets core contracts

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Plan / Scope

Add zero-DOM state machines & helpers under `packages/core/src/machines/`:
- `transfer.ts` (`@monok/transfer@1` — dual-list shuttle move/moveAll/search)
- `mentions.ts` (`@monok/mentions@1` — cursor `@trigger` parser & filtered mention replacement)
- `date-range.ts` (UTC ISO preset range resolver: today, last7d, last30d, thisMonth)
