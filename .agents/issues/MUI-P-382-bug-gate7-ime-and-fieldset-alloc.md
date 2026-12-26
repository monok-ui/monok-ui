# MUI-P-382 — Fix Gate 7 IME guards in `wave72` & zero-alloc `ariaDescribedBy` in `fieldset.ts`

- **Type:** bug
- **Status:** closed
- **Owner:** parent
- **Commit:** pending-commit

## Summary
Resolved all 4 violations reported by `verify-adapter-invariants`:
1. Added `isImeComposing(event)` guard before handling `Enter` / navigation keys in `packages/{react,vue,angular}/src/wave72.{tsx,ts}`.
2. Replaced array allocation inside `projectSnapshot` of `packages/core/src/machines/fieldset.ts` with direct string composition.
