# MUI-H-171: Mini-Program Wave 55 (`accept-language`, `safe-origin` — 61 Modules, 142 SFCs)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave55
- **Created:** 2026-12-26

## Scope
Add 2 zero-DOM pure ES2022 modules (`59 -> 61` non-test `src/*.ts` modules) and 4 easycom Vue 3 SFCs (`138 -> 142` SFCs) to `packages/mp/`:
- `packages/mp/src/accept-language.ts`: `parseMpAcceptLanguage`, `negotiateMpLanguage` (RFC 9110 §12.5.4 q-values, explicit `q=0` exclusions enforced before wildcard `*`, prefix fallback).
- `packages/mp/src/safe-origin.ts`: `parseMpSafeOrigin`, `isMpAllowedOrigin` (exact scheme/host/port triple, default port normalization for `http:80`/`https:443`, anti-prefix-spoofing, rejects credentials/paths/queries/fragments/opaque `null`).
- Zero DOM globals (`window`, `document`, `HTMLElement`) and zero `@monok-ui/core` runtime imports.
- Export in `packages/mp/src/index.ts` and `packages/mp/package.json`.
- Add 4 SFCs under `packages/mp/sfc/`:
  - `mk-accept-language-badge.vue`
  - `mk-origin-trust-badge.vue`
  - `mk-cors-origin-pill.vue`
  - `mk-number-field-bar.vue`
- Add unit tests in `packages/mp/src/mp.test.ts`.
