# MUI-P-111: React, Vue & Angular `wave24` Adapters (I18n, Meter, Toolbar, ReorderableList)

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Goal
Ship cross-framework adapters adhering to all Gate 7 invariants (`'use client';`, `isImeComposing`, logical CSS only):
- `@monok-ui/react/wave24`: `MonokI18nProvider`, `useMonokI18n`, `Meter`, `Toolbar`, `ReorderableList`
- `@monok-ui/vue/wave24`: `provideMonokI18n`, `useMonokI18n`, `MkMeter`, `MkToolbar`, `MkReorderableList`
- `@monok-ui/angular`: `MkMeterComponent`, `MkToolbarComponent` (28 -> **30** standalone Angular components)
