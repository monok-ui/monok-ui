# MUI-H-005: Document @monok-ui/mp easycom usage and @monok-ui/wc Light DOM guides

- **Type**: docs
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Neither `@monok-ui/mp` nor `@monok-ui/wc` had a package `README.md` documenting setup, subpath exports, `sideEffects` rules, `easycom` configuration, single `<page-container>` `OverlayHost` invariants, or non-destructive Light DOM usage.

## Changes Shipped

- Created concise `packages/mp/README.md` covering subpath exports, `easycom` config, WXSS import (no global `px -> rpx`), single `<page-container>` `OverlayHost` rules, and `IndexBar` usage.
- Created concise `packages/wc/README.md` covering non-destructive Light DOM invariants, all 6 elements and `/register` entrypoints, `sideEffects` preservation, controlled/uncontrolled mode, and example markup.

## Verification

- `pnpm exec tsx scripts/verify-package-boundaries.ts` — `[PASS] verify-package-boundaries: verified 79 boundary target(s).`
