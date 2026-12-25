# MUI-P-046: Advertise genuine `framework: "angular"` implementations across all 21 matching manifests

- **Type**: chore
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`@monok-ui/angular` ships 22 standalone Signals components (many with real `NG_VALUE_ACCESSOR` CVA), yet older manifests omitted `framework: "angular"` (or used `wc`/`angular-standalone` placeholders).

## Verification

- Updated 20 manifests to declare real `angular-web` (`@monok-ui/angular`, subpath `.`), rebuilt `registry/index.json` & `registry/llms.txt`, and confirmed `verify-registry-exports.ts` passes cleanly.
