# MUI-H-078: `Editorial` (28 -> 30) & `Liquid Glass` (27 -> 29) CSS Modules

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `angle-slider.css` and `grid-list.css` to both `design-packs/editorial` (28 -> 30 component CSS modules, zero-blur milestone) and `design-packs/liquid-glass` (27 -> 29 component CSS modules), updated `package.json` exports and `README.md` tables for both packs, and rebuilt both packs cleanly.

## Key Invariants
- `editorial`: strictly `--mk-editorial-*` tokens, zero `backdrop-filter`, logical CSS only, `prefers-reduced-motion: reduce`, and `forced-colors: active`.
- `liquid-glass`: strictly `--mk-glass-*` tokens, logical CSS only, `@supports not (backdrop-filter: blur(1px))`, `prefers-reduced-transparency: reduce`, `prefers-reduced-motion: reduce`, and `forced-colors: active` disabling blur.
