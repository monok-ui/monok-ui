# MUI-H-085: `website/` Detail Modal Prev/Next Arrow Navigation & Smoke Checks

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `#detail-prev-btn` and `#detail-next-btn` navigation controls inside the component detail modal with `ArrowLeft`/`ArrowRight` keyboard cycling through the currently filtered list (ignoring editable inputs and `isComposing`), RTL-aware arrow mirroring and localized `EN / 中文 / العربية` labels, and zero `innerHTML`/`outerHTML`. Linked `../examples/interop/stopwatch-shortcut-demo.html` in `#live-galleries`, synced `#pack-compare-strip` and `LOCALE_STRINGS` to actual disk counts (**Sculpted Solid: 33**, **Editorial: 32**, **Liquid Glass: 31**), and extended `website/smoke-check.mjs` to assert the new modal navigation, demo link, pack counts (`>= 33`, `== 32`, `== 31`), WC/MP/SFC counts (`50 / 27 / 74`), and zero-DOM / security / logical CSS invariants.
