# MUI-P-048: Guard OverlayManager Escape against CJK IME composition & preserve returnFocusTo on layer re-register

- **Type**: bug
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Auditing `packages/dom/src/overlay-manager.ts` surfaced two real production defects:
1. Pressing `Escape` during active IME composition (`isComposing` / `keyCode === 229`) closed the topmost modal instead of canceling only the IME candidate window.
2. Re-registering an already-active `layer.id` overwrote `returnFocusTo` with the currently active element inside the overlay instead of preserving the original trigger element.

## Verification

- Fixed both in `packages/dom/src/overlay-manager.ts`.
- Verified by `packages/conformance/src/goal-w13-overlay-ime.test.ts`.
