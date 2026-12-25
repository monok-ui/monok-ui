# MUI-P-026: Add `monok list` / `monok search` + `--json` AI-friendly CLI output

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`@monok-ui/cli` currently supports `validate`, `inspect`, `add`, `status`, and `diff`. AI coding agents and CI scripts also benefit from `list` and `search <query>` (with `--framework`, `--design`, `--json`) directly over the 70+ item registry without starting an MCP server.
