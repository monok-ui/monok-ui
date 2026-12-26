# MUI-H-148: `@monok-ui/mp` 51 -> 53 Zero-DOM Modules (`base64-url`, `csp-nonce`) & 122 -> 126 Easycom SFCs

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added 2 pure zero-DOM ES2022 modules (`packages/mp/src/base64-url.ts`, `packages/mp/src/csp-nonce.ts`; `51 -> 53` non-test `.ts` files in `packages/mp/src/`, `50 -> 52` subpath exports excluding `.` and `./sfc/*`), exported them from `packages/mp/src/index.ts` and `packages/mp/package.json`, added 4 easycom Vue 3 SFCs under `packages/mp/sfc/` (`mk-json-path-pill.vue`, `mk-external-link.vue`, `mk-encoded-token-pill.vue`, `mk-csp-nonce-badge.vue`; `122 -> 126` SFCs), and added unit tests in `packages/mp/src/mp.test.ts` (151 -> **155** passed).
