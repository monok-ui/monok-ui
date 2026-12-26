# MUI-H-088: `Editorial` 32 -> 34 Zero-Blur CSS & `Liquid Glass` 31 -> 33 Optical CSS

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `split-button.css` and `countdown-button.css` to both `@monok-ui/design-editorial` and `@monok-ui/design-liquid-glass`, updated `scripts/build.ts`, `package.json`, and `README.md` in each pack, and rebuilt both packs cleanly.

## Key Invariants
- Editorial: strictly `--mk-editorial-*` tokens, zero `backdrop-filter`, logical CSS only, `prefers-reduced-motion: reduce`, and `forced-colors: active`.
- Liquid Glass: strictly `--mk-glass-*` tokens, logical CSS only, `@supports not (backdrop-filter: blur(1px))`, `prefers-reduced-transparency: reduce`, `prefers-reduced-motion: reduce`, and `forced-colors: active` disabling blur.
