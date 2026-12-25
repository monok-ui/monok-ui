# MUI-P-115: Harden `toast.ts` (`UPDATE`, `dedupe`, `enqueuePromiseToast`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add in-place `UPDATE` event (preserving slot position), optional `dedupe` count accumulation (`count` on `ToastItem`), and `enqueuePromiseToast(machine, promise, options)` helper to `@monok-ui/core/toast`.
