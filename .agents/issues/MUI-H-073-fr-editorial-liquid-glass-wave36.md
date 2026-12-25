# MUI-H-073: `Editorial` (26 -> 28) & `Liquid Glass` (25 -> 27) CSS Modules

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `navigation-rail.css` and `range-slider.css` to both `design-packs/editorial` (26 -> 28 component CSS modules) and `design-packs/liquid-glass` (25 -> 27 component CSS modules), updated `package.json` exports and `README.md` tables for both packs, and rebuilt both packs cleanly.

## Key Invariants
- `editorial`: strictly `--mk-editorial-*` tokens, zero `backdrop-filter`, logical CSS only, `prefers-reduced-motion`, and `forced-colors: active`.
- `liquid-glass`: strictly `--mk-glass-*` tokens, optical glass with `@supports not (backdrop-filter: blur(1px))`, `prefers-reduced-transparency: reduce`, `prefers-reduced-motion: reduce`, `forced-colors: active` disabling blur, and logical CSS only.
