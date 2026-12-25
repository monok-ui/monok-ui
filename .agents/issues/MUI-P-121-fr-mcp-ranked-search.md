# MUI-P-121: Ranked Component Search in `@monok-ui/mcp` (`search_components`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Upgrade `@monok-ui/mcp` `search_components` to rank matching artifacts by exact id/name > prefix > word/summary/useWhen relevance (tie-breaking alphabetically) with zero extra dependencies, and add regression coverage in `packages/mcp/src/mcp.test.ts`.
