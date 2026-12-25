# MUI-H-018: Add pure MP form-validation helpers and 5 easycom Vue 3 SFCs

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`@monok-ui/mp` lacked a zero-DOM form validation utility and 5 Wave 4–8 easycom Vue 3 SFC templates for uni-app / Mini-Program consumers.

## Plan / Scope

- Add pure zero-DOM `packages/mp/src/form-validation.ts` (`validateField`, `validateForm`: `required`, `minLength`, `maxLength`, `pattern` with `/g`/`/y` safety, custom `validator`, rule arrays, numeric `0` non-empty handling).
- Export via `packages/mp/src/index.ts` and `./form-validation` in `packages/mp/package.json`.
- Add 5 easycom Vue 3 SFCs under `packages/mp/sfc/` (20 SFCs total): `mk-form-field.vue`, `mk-password-input.vue`, `mk-descriptions.vue`, `mk-code-block.vue`, and `mk-banner.vue`.
- Add unit tests in `packages/mp/src/mp.test.ts`.

## Verification

- `pnpm --filter @monok-ui/mp run build` — passed (`tsc -p tsconfig.json`, exit 0).
- `pnpm --filter @monok-ui/mp run test` — `1 passed (1)`, `8 passed (8)`.
- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 111 boundary target(s).`
