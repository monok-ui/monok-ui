# MUI-P-042: Add `monok doctor` ecosystem health check command

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Following Chakra UI v3 / shadcn CLI v4 best practices, give developers and AI agents a single read-only `monok doctor [--cwd <dir>] [--registry <dir>] [--json]` command auditing:
- Node.js version (`>= 20`)
- `monok.json` existence & schema validity
- `monok.lock` integrity & modified local source files
- Registry `index.json` availability & artifact count
