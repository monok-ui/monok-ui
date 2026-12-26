# MUI-H-191: Interop Demo (`link-encoding-demo.html`) & README Milestone Updates

- **Status:** closed
- **Commit:** pending-commit
- **Type:** docs
- **Owner:** helium-wave58
- **Created:** 2026-12-26

## Summary
- Added `examples/interop/link-encoding-demo.html`:
  - Uses `../../design-packs/sculpted-solid/dist/index.css`, logical CSS only, Light/Dark, LTR/RTL, and Preset (`crisp`/`warm`/`cobalt`) toggles.
  - Imports and registers `link-rel-badge-register.js` and `encoding-badge-register.js` via ES module `<script type="module">`.
  - Uses `header="*, br;q=0, identity;q=0"` with `supported="br,gzip,identity"` so `gzip` cleanly demonstrates `q=0` exclusions overriding `*`.
  - Zero CSS `backdrop-filter:` and zero `innerHTML`.
- Updated `examples/interop/README.md` (`csp-range-demo.html`, `link-encoding-demo.html`, `90` WC elements).
- Updated `packages/wc/README.md` (`90` elements, including `csp-audit-badge`, `range-header-badge`, `link-rel-badge`, and `encoding-badge`).
- Updated `packages/mp/README.md` (`67` non-test `src/*.ts` modules, `154` easycom SFCs).
