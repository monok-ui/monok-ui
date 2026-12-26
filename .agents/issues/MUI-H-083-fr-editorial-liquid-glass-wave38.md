# MUI-H-083: `Editorial` (30 -> 32) & `Liquid Glass` (29 -> 31) CSS Modules

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `stopwatch.css` and `shortcut-recorder.css` to both `design-packs/editorial` (30 -> 32 component CSS modules, zero-blur) and `design-packs/liquid-glass` (29 -> 31 component CSS modules), updated `package.json` exports and `README.md` tables for both packs, and rebuilt both packs cleanly.

## Key Invariants
- `editorial`: strictly `--mk-editorial-*` tokens, zero `backdrop-filter`, logical CSS only, `prefers-reduced-motion: reduce`, and `forced-colors: active`.
- `liquid-glass`: strictly `--mk-glass-*` tokens, logical CSS only, `@supports not (backdrop-filter: blur(1px))`, `prefers-reduced-transparency: reduce`, `prefers-reduced-motion: reduce`, and `forced-colors: active` disabling blur.
