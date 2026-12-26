# MUI-H-190: Add `link-rel-badge.css` & `encoding-badge.css` to Editorial (`70 -> 72`) & Liquid Glass (`69 -> 71`)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave58
- **Created:** 2026-12-26

## Summary
- Added `link-rel-badge.css` and `encoding-badge.css` to `@monok-ui/design-editorial` (`70 -> 72` component stylesheets):
  - Zero `backdrop-filter`, logical CSS only, `prefers-reduced-motion: reduce`, `forced-colors: active`.
  - Updated `design-packs/editorial/scripts/build.ts`, `design-packs/editorial/package.json`, and `design-packs/editorial/README.md`.
- Added `link-rel-badge.css` and `encoding-badge.css` to `@monok-ui/design-liquid-glass` (`69 -> 71` component stylesheets):
  - Logical CSS only, optical `backdrop-filter` blur + `@supports not (backdrop-filter: blur(1px))` + `prefers-reduced-transparency: reduce` + `prefers-reduced-motion: reduce` + `forced-colors: active`.
  - Updated `design-packs/liquid-glass/scripts/build.ts`, `design-packs/liquid-glass/package.json`, and `design-packs/liquid-glass/README.md`.
- Verified **0** physical directional CSS properties across all 4 new stylesheets and **0** `backdrop-filter` matches across `design-packs/editorial/dist/*.css`.
