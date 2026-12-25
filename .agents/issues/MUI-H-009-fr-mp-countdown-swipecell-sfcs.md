# MUI-H-009: Add MP countdown, swipe-cell helpers, and five Vue 3 easycom SFCs

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Inspired by Vant 4, NutUI 4, and TDesign Mobile, `@monok-ui/mp` benefits from zero-DOM countdown formatting and swipe-cell reveal state models plus ready-to-drop Vue 3 easycom SFC templates for common mini-program UI patterns.

## Changes Shipped

- Added `packages/mp/src/countdown.ts` (`createCountdownModel` and `formatCountdownTime`: pure zero-DOM ms formatter returning `{ days, hours, minutes, seconds, milliseconds, formatted, completed, remainingMs, running }` with `start`, `pause`, `reset`, and `step`).
- Added `packages/mp/src/swipe-cell.ts` (`createSwipeCellModel`: pure zero-DOM discrete `closed`/`left`/`right` reveal state helper with velocity/threshold `resolveDragRelease`, width clamping, and disabled guard).
- Exported both in `packages/mp/src/index.ts` and `packages/mp/package.json` (`0.2.0`, subpaths `./countdown` and `./swipe-cell`).
- Added 5 Vue 3 easycom SFC templates in `packages/mp/sfc/`: `mk-notice-bar.vue`, `mk-price.vue` (large integer + small decimal + currency symbol + thousands grouping + strikethrough), `mk-result.vue`, `mk-count-down.vue`, and `mk-avatar-group.vue`.
- Added unit tests for both models in `packages/mp/src/mp.test.ts` (5 tests total).

## Verification

- `pnpm --filter @monok-ui/mp run build` — exit 0
- `pnpm --filter @monok-ui/mp run test` — `Test Files 1 passed (1)`, `Tests 5 passed (5)` (5ms)
- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 91 boundary target(s).`
