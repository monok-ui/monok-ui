# MUI-P-089: Conformance Tests for `pin-input` Hardening

- **Type**: `chore`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Add `packages/conformance/src/goal-w21-pin-input-hardening.test.ts` verifying memoized `cells` identity, `numericOnly` sanitization (`"Code: 123-456"` -> `"123456"`), mid-code paste splicing, and duplicate `onComplete` suppression.
