# MUI-P-232: Core Machines — ConfirmQueue & StepperForm (94 Subpaths)

- **ID**: `MUI-P-232`
- **Type**: `fr`
- **Owner**: `parent`
- **Status**: `closed`
- **Created**: `2026-12-26`
- **Closed**: `2026-12-26`
- **Commit**: `pending-commit`

## Summary

Added zero-DOM ES2022 `createStoreMachine` contracts `packages/core/src/machines/confirm-queue.ts` (serialized confirmation queue preventing overlapping modals) and `packages/core/src/machines/stepper-form.ts` (multi-step form progression with per-step validity, `dirtySteps`, and `furthestVisitedIndex`), pushing `@monok-ui/core` to **94 named subpaths (95 exports)**.
