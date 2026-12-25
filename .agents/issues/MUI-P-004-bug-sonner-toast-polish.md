# MUI-P-004: Upgrade ToastQueue & ToastViewport to Sonner-grade UX & a11y

- **Type**: bug
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Benchmarking against **Sonner** surfaced 4 polish gaps in Monok's toast system:
1. Missing `document.hidden` (`visibilitychange`) auto-dismiss pause.
2. Missing stacked visual depth (`translateY`/`scale` layering + hover/focus expand).
3. Missing velocity-aware swipe dismiss rule (`distance >= threshold || velocity > 0.11 px/ms`).
4. Missing `Alt+T` keyboard focus shortcut.

## Plan / Scope

- Add `shouldDismissSwipe(distance, velocityPxPerMs, thresholdPx)` pure helper + `expanded` state in `packages/core/src/machines/toast.ts`.
- Upgrade `ToastViewport` in `packages/react/src/controls.tsx` with `visibilitychange` listener, hover expand, `Alt+T` focus shortcut, and CSS custom property depth vars (`--mk-toast-index`, `--mk-toast-offset`).
- Update `design-packs/sculpted-solid/src/styles/toast.css`.
- Add conformance tests verifying all 4 behaviors.

## Verification

- `pnpm --filter @monok-ui/conformance run test`
