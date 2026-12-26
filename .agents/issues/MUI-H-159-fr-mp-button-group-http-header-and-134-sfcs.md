# MUI-H-159: MP Wave 53 (`button-group`, `http-header` — 57 Modules, 134 Easycom SFCs)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave53
- **Created:** 2026-12-26

## Scope
Add 2 pure zero-DOM ES2022 modules to `packages/mp/src/` (`55 -> 57` non-test `src/*.ts` files), exported from `packages/mp/src/index.ts` and `packages/mp/package.json`, zero DOM globals, zero `@monok-ui/core` runtime imports:
- `button-group.ts` (matching `packages/core/src/machines/button-group.ts` WCAG 2.2 `>=24px` target floor and roving index math)
- `http-header.ts` (matching `packages/core/src/machines/http-header.ts` RFC 9110 header name/value validation, `Cache-Control` `max-age`, `Content-Disposition` filename extraction)

Add 4 easycom Vue 3 SFCs under `packages/mp/sfc/` (`130 -> 134` SFCs):
- `mk-button-group.vue`
- `mk-http-cache-badge.vue`
- `mk-api-endpoint-badge.vue`
- `mk-webhook-retry-timeline.vue`

Add unit tests in `packages/mp/src/mp.test.ts`.
