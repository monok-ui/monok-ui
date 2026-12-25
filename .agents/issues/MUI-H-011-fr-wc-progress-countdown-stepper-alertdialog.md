# MUI-H-011: Add Light DOM Web Components for progress, countdown, number-input, and alert-dialog

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Following `MUI-H-008`, `@monok-ui/wc` needed non-destructive Light DOM enhancers for progress bars, countdown timers, numeric spinbuttons, and locked-by-default confirmation alert dialogs so Svelte 5, SolidJS, Astro, Angular Hydration, and Vanilla HTML users have complete interactive primitives without Shadow DOM.

## Changes Shipped

- Added `packages/wc/src/progress.ts` & `progress-register.ts` (`mk-wc-progress`: `role="progressbar"`, `value`/`min`/`max`/`indeterminate`/`label` attrs, clamps bounds, removes `aria-valuenow` when indeterminate, updates optional `[data-part="track"]` and `[data-part="indicator"]` width).
- Added `packages/wc/src/countdown.ts` & `countdown-register.ts` (`mk-wc-countdown`: `role="timer"`, `duration-ms`/`format`/`auto-start`/`interval-ms`/`label` attrs, tabular-nums output, `start()`/`pause()`/`reset()`/`step()`, `mk-change` & `mk-finish` events; skips DOM mutation while disconnected so child nodes stay intact).
- Added `packages/wc/src/number-input.ts` & `number-input-register.ts` (`mk-wc-number-input`: `role="spinbutton"`, ArrowUp/Down, Shift+Arrow/PageUp/PageDown step, Home/End bounds, IME `isComposing` guard, min/max clamping, decimal-safe rounding, disabled increment/decrement buttons).
- Added `packages/wc/src/alert-dialog.ts` & `alert-dialog-register.ts` (`mk-wc-alert-dialog`: `role="alertdialog"`, backdrop click and Escape locked by default unless `close-on-backdrop` or `close-on-escape` is explicitly set, focuses `[data-part="cancel-trigger"]` first on open, emits `confirm`/`cancel` and `mk-open-change`, restores focus on close).
- Exported all 4 elements and `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` (preserving `"sideEffects": ["**/*register.js", "**/*.css"]`).
- Updated `packages/wc/README.md` element table to list all 14 elements.
- Expanded `packages/wc/src/wc.test.ts` with 4 `happy-dom` tests covering all 4 new elements (17 tests total).

## Verification

- `pnpm --filter @monok-ui/wc run build` — exit 0
- `pnpm --filter @monok-ui/wc run test` — `Test Files 1 passed (1)`, `Tests 17 passed (17)` (31ms)
- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 111 boundary target(s).`
