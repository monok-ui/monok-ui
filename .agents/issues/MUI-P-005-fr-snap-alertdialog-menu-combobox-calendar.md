# MUI-P-005: Add Vaul-style Sheet snap points, AlertDialog, DropdownMenu, Combobox & Calendar

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

OSS benchmark against **Vaul**, **Base UI 1.0**, **Radix UI**, and **Wot Design Uni** identified 5 core missing primitives needed for real consumer & SaaS apps:
- Vaul-style sheet snap points + velocity-aware dismiss (`sheet-snap.ts`)
- Non-accidental destructive `AlertDialog` (`role="alertdialog"`, locked outside click)
- `DropdownMenu` (`@monok/menu@1`: arrow/Home/End/typeahead)
- `Combobox` (`@monok/combobox@1`: IME-safe searchable listbox)
- `Calendar` (`@monok/calendar@1`: single & range selection grid + keyboard navigation)

## Plan / Scope

- Add pure zero-DOM core machines: `sheet-snap.ts`, `menu.ts`, `combobox.ts`, `calendar.ts`.
- Add `design-packs/sculpted-solid/src/styles/menus-and-calendar.css`.
- Add React & Vue adapters plus thorough conformance tests.

## Verification

- `pnpm run build && pnpm run typecheck && pnpm test && pnpm run verify`
