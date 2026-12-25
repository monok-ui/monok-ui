# MUI-P-010: Add FloatingDock, TicketCard & unified ActionSheet (native/JS graded fallback)

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Consumer flagship apps (Apple Music, Flighty, Airbnb) rely on floating capsule tab docks, perforated ticket/pass layouts, and unified `ActionSheet` wrappers that delegate to `MonokNativeCore` on native targets while degrading cleanly to a Web/JS sheet when unavailable.

## Plan / Scope

- Create `design-packs/sculpted-solid/src/styles/consumer-mobile.css`.
- Create `packages/react/src/consumer-mobile.tsx` (`FloatingDock`, `TicketCard`, `ActionSheet`).
- Export from `packages/react/src/index.ts` and `packages/react/package.json`.
- Add conformance tests verifying keyboard/selection, ticket slots, and ActionSheet fallback.

## Verification

- `pnpm run build && pnpm test && pnpm run verify`
