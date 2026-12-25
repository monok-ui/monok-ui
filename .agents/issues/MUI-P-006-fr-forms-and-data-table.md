# MUI-P-006: Add Textarea, Tag, SearchBar, ToggleGroup, RadioCardGroup & DataTable

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

OSS benchmark against **shadcn/ui**, **Base UI**, and **Wot Design Uni** highlighted common everyday form and SaaS display widgets still missing from `@monok-ui/react`.

## Plan / Scope

- Implement `Textarea` (auto-resize + char counter), `Tag` (removable), `SearchBar` (IME-safe + shortcut hint), `ToggleGroup`, `RadioCardGroup`, and lightweight sortable `DataTable` in `packages/react/src/forms-and-data.tsx`.
- Cover with conformance tests in `packages/conformance/src/goal-w1-conformance.test.ts`.

## Verification

- `pnpm run build && pnpm run typecheck && pnpm test && pnpm run verify`
