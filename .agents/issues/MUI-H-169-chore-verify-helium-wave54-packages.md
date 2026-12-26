# MUI-H-169: Verify Helium Wave 54 Packages & Static Audits

- **Status:** closed
- **Commit:** pending-commit
- **Type:** chore
- **Owner:** helium-wave54
- **Created:** 2026-12-26

## Scope
- Build, typecheck, and run Vitest on `@monok-ui/design-editorial`, `@monok-ui/design-liquid-glass`, `@monok-ui/wc`, and `@monok-ui/mp`.
- Static audits:
  - 0 `backdrop-filter` in `design-packs/editorial/dist/*.css`
  - 0 CSS `backdrop-filter:` and 0 `innerHTML` in `examples/interop/button-group-http-cache-demo.html`
  - 0 `window`/`document`/`HTMLElement` and 0 `@monok-ui/core` runtime imports in `packages/mp/src/*.ts` (excl. `*.test.ts`)
  - 0 physical directional CSS properties in the 4 new CSS files
