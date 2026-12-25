# MUI-P-032: Add automated Registry -> Package Exports & Dist Integrity Gate

- **Type**: chore
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

With 80+ registry manifests pointing at `package.name` + `package.subpath` across 19 workspace packages, manual checks risk drift or dead export paths. A mechanical Node/TS gate guarantees every manifest package reference resolves to a real `exports` entry whose compiled artifact exists on disk.
