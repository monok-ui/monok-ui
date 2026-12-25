# MUI-H-002: Add IndexBar model and Wot Design Uni–inspired Vue 3 SFCs

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Mini-program and uni-app developers expect ready-to-use `easycom`-compatible Vue 3 SFCs and alphabetical jump navigation (`IndexBar`) matching Wot Design Uni DX while keeping Monok's single `<page-container>` `OverlayHost` invariant.

## Changes Shipped

- Added `packages/mp/src/index-bar.ts` exporting pure zero-DOM `createIndexBarModel` (deterministic `scrollId` sanitization, `jumpTo`, `jumpToIndex`, `jumpByRatio`, `step`, `setDragging`, `syncFromScrollTop`, `setSections`, `subscribe`).
- Re-exported `index-bar` from `packages/mp/src/index.ts` and added `./index-bar` and `./sfc/*` exports in `packages/mp/package.json`.
- Added unit tests for `createIndexBarModel` in `packages/mp/src/mp.test.ts`.
- Authored Vue 3 `<script setup lang="ts">` SFCs under `packages/mp/sfc/`:
  - `mk-button.vue`
  - `mk-switch.vue`
  - `mk-checkbox.vue` (tri-state matching `@monok/checkbox@1`)
  - `mk-sheet.vue` (single WeChat `<page-container>` wrapper with reactive host re-subscription)
  - `mk-action-sheet.vue` (data-driven list over `mk-sheet`)

## Verification

- `pnpm --filter @monok-ui/mp run build` — exit 0
- `pnpm --filter @monok-ui/mp run test` — `Test Files 1 passed (1)`, `Tests 3 passed (3)` (4ms)
- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 79 boundary target(s).`
