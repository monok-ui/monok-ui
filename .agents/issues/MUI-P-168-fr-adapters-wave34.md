# MUI-P-168: Three-framework Wave 34 adapters (RangeSlider & Menubar)

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added `wave34` adapters (`RangeSlider`, `Menubar`) across React (`packages/react/src/wave34.tsx`), Vue (`packages/vue/src/wave34.ts`), and Angular (`packages/angular/src/wave34.ts` -> **40 standalone Angular components milestone**, both with `ngOnDestroy`), with explicit `./wave34` subpath exports and `isImeComposing` guards.
