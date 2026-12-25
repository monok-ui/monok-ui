# MUI-P-126: Add Relevance Ranking to `monok search` (`@monok-ui/cli`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Upgrade `searchRegistry` in `packages/cli/src/commands.ts` to rank matches (exact id/slug/name > prefix > id/name substring > kind/pack > summary/useWhen) with alphabetical tie-breaking, matching `@monok-ui/mcp`.
