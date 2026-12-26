# MUI-H-164: Web Components Wave 54 (`button-group`, `http-cache-badge` — 82 Elements)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave54
- **Created:** 2026-12-26

## Scope
Add 2 non-destructive Light DOM Web Components to `packages/wc/` (`80 -> 82` elements milestone), each with `/register` side-effect subpath exports in `packages/wc/package.json` and re-exported from `packages/wc/src/index.ts`:
- `button-group` (`<mk-wc-button-group>`): non-destructive Light DOM enhancer with `role="group"`, roving `Arrow`/`Home`/`End` keyboard focus (RTL-mirrored horizontal arrows, vertical `ArrowDown`/`ArrowUp`), WCAG 2.2 `>=24px` target floor (`data-min-target-px`), disabled skipping, and safe disabled propagation.
- `http-cache-badge` (`<mk-wc-http-cache-badge>`): non-destructive Light DOM badge with directive-list `no-store` detection (never substring `.includes('no-store')`), strict RFC 9110 header validation, and MUI-H-162 `Content-Disposition` filename guards.

Add unit tests in `packages/wc/src/wc.test.ts`.
