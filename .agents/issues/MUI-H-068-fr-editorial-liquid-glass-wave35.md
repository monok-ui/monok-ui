# MUI-H-068: `Editorial` (24 -> 26) & `Liquid Glass` (23 -> 25) CSS Modules

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `search-field.css` and `color-swatch-picker.css` to both `design-packs/editorial` (zero `backdrop-filter`, logical CSS only, `prefers-reduced-motion`, `forced-colors`) and `design-packs/liquid-glass` (optical glass with `@supports not (backdrop-filter: blur(1px))`, `prefers-reduced-transparency`, `prefers-reduced-motion`, and `forced-colors` disabling blur, logical CSS only). Updated `package.json` exports and `README.md` for both packs and rebuilt both dist outputs (`editorial`: 26 component CSS files, `liquid-glass`: 25 component CSS files).
