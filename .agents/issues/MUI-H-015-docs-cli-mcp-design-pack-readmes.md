# MUI-H-015: Add source-accurate READMEs for CLI, MCP, Editorial, and Liquid Glass

- **Type**: docs
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`@monok-ui/cli`, `@monok-ui/mcp`, `@monok-ui/design-editorial`, and `@monok-ui/design-liquid-glass` lacked package-level READMEs documenting their exact shipped commands, tools, exports, token scopes, and fallback guarantees.

## Changes Shipped

- Added `packages/cli/README.md` documenting exact commands and flags from `packages/cli/src/bin.ts` & `commands.ts` (`init`, `list`, `search`, `validate`, `inspect`, `add`, `status`, `diff`, `help`, including `--json`), security/integrity invariants (`monok.lock`, SHA-256 verification, zero install scripts, path traversal containment), and programmatic exports.
- Added `packages/mcp/README.md` documenting the stdio JSON-RPC 2.0 server (`monok-mcp`, protocol `2024-11-05`, `--registry` / `MONOK_REGISTRY_DIR`), all 4 tools in `packages/mcp/src/tools.ts` (`search_components`, `get_component_manifest`, `plan_install`, `validate_manifest`), enum constraints, and `generateLlmsTxt`.
- Added `design-packs/editorial/README.md` documenting `@monok-ui/design-editorial` (`0.3.0`, `designId: "editorial"`, `ink` light/dark preset, `--mk-editorial-*`, zero `backdrop-filter`, 8 component CSS exports).
- Added `design-packs/liquid-glass/README.md` documenting `@monok-ui/design-liquid-glass` (`0.3.0`, `designId: "glass"`, `frost`/`obsidian` light/dark presets, `--mk-glass-*`, graded `@supports` & `prefers-reduced-transparency` fallbacks, 9 component CSS exports).

## Verification

- `pnpm exec tsx scripts/verify-md-links.ts` — `[PASS] verify-md-links: verified 42 relative markdown link(s).`
- Cross-checked every documented command, flag, tool name, schema enum, CSS export, and version against package sources and `package.json`.
