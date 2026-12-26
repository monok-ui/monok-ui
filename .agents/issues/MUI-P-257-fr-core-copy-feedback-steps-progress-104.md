# MUI-P-257 — Core Subpaths 102 → 104: CopyFeedback & StepsProgress

- **Status**: closed
- **Type**: fr
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
Added zero-DOM ES2022 `createCopyFeedbackMachine` (`copy-feedback.ts`: `idle -> copied | error`, injectable clock timeout reset) and `createStepsProgressMachine` (`steps-progress.ts`: `count`, `step`, `linear`, `percent`, `isFirst`/`isLast`/`isComplete`).
