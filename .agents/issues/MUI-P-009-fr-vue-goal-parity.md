# MUI-P-009: Add Vue 3 parity for Menus, Combobox, Calendar, Forms & AI v2

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Keep Tier-1 Vue 3 Web parity aligned with React across the newly benchmarked OSS Wave 1 primitives.

## Plan / Scope

- Create `packages/vue/src/menus.ts` (`MkAlertDialog`, `MkDropdownMenu`, `MkCombobox`, `MkCalendar`).
- Create `packages/vue/src/forms-and-ai-v2.ts` (`MkTextarea`, `MkTag`, `MkSearchBar`, `MkStreamingText`, `MkApprovalBanner`, `MkChainOfThought`).
- Export from `packages/vue/src/index.ts` and `packages/vue/package.json`.
- Cover with conformance tests in `packages/conformance/src/goal-w2-conformance.test.ts`.

## Verification

- `pnpm --filter @monok-ui/vue run build && pnpm --filter @monok-ui/conformance run test`
