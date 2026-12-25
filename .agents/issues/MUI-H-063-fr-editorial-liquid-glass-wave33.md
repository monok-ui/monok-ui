# MUI-H-063: `Editorial` (22 -> 24) & `Liquid Glass` (21 -> 23) CSS Modules

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `callout.css` and `time-field.css` to `design-packs/editorial` (zero `backdrop-filter`, logical CSS only, `prefers-reduced-motion`, `forced-colors`) and `design-packs/liquid-glass` (optical glass with `@supports not (backdrop-filter: blur(1px))`, `prefers-reduced-transparency`, `prefers-reduced-motion`, `forced-colors` disabling blur, logical CSS only). Updated `package.json` exports and `README.md` for both packs and rebuilt both packs.
