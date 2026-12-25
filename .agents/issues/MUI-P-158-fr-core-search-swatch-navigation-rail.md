# MUI-P-158: Core machines SearchField, ColorSwatchPicker, NavigationRail

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added pure zero-DOM ES2022 state machines in `packages/core/src/machines/` (`search-field.ts`, `color-swatch.ts`, `navigation-rail.ts`) bringing `@monok-ui/core` to **73 named subpaths / 74 exports**. All snapshot array projections are memoized for React 19 `useSyncExternalStore` stability and Gate 7 compliance.
