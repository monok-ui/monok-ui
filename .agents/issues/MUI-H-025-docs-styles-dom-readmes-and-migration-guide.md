# MUI-H-025: `@monok-ui/styles` & `@monok-ui/dom` READMEs and Migration Guide

- **Type**: `docs`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Created `packages/styles/README.md` accurately documenting `@monok-ui/styles` exports (`./monok.css`, `./mp/monok.wxss`, `./rn`), re-exported React Native symbols from `src/rn.ts`, `sideEffects`, and asset copy build step.
- Created `packages/dom/README.md` accurately documenting `@monok-ui/dom` exports (`.`, `./normalize`, `./overlay-manager`, `./connectors`, `./connectors-extra`), `isImeComposing`, `toReactProps`, `toVueProps`, `getOverlayManager`, `live-announcer.ts` (`announce`, `clearAnnouncements`, `destroyLiveAnnouncer` via root barrel `.`), and all DOM connectors.
- Created `docs/MIGRATION_AND_INTEGRATION.md` with copy-paste integration guides for React 18/19, Vue 3.5+, Angular 17–19 Signals, Light DOM Web Components, uni-app easycom SFCs, and React Native, plus RTL (`dir="rtl"`), Windows `forced-colors: active`, and mobile WebView polish (`touch-action`, safe-area insets, `dvh`, IME safety).
