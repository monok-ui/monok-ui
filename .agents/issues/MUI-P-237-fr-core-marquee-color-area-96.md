# MUI-P-237 — Core Subpaths 94 → 96: Marquee & 2D ColorArea

- **Status**: closed
- **Type**: fr
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Added zero-DOM ES2022 `createMarqueeMachine` (`marquee.ts`) and `createColorAreaMachine` (`color-area.ts`) using canonical `createStoreMachine`, `Number.isFinite` guards, reduced-motion pause handling, and RTL-aware 2D coordinate stepping.
