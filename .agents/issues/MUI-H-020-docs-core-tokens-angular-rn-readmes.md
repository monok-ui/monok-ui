# MUI-H-020: Add source-accurate READMEs for Core, Tokens, Angular, and React Native

- **Type**: docs
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`@monok-ui/core`, `@monok-ui/tokens`, `@monok-ui/angular`, and `@monok-ui/react-native` lacked package-level READMEs reflecting their actual exported APIs, subpaths, versions, and peer dependencies.

## Plan / Scope

- Inspect `package.json`, `src/index.ts`, and exported source modules for all 4 packages.
- Add concise, source-accurate `packages/core/README.md`, `packages/tokens/README.md`, `packages/angular/README.md`, and `packages/react-native/README.md`.

## Verification

- `pnpm exec tsx scripts/verify-md-links.ts` — `[PASS] verify-md-links: verified 49 relative markdown link(s).`
- Cross-checked versions, subpaths, peer dependencies, Angular selectors, and exported symbols against each package's `package.json` and `src/` files.
