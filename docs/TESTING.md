# Testing & Quality Gates

## Local checks

A change runs the smallest set that covers it, see [monok-change](../.agents/skills/monok-change/SKILL.md). All of them are:

```sh
pnpm run build      # Cleans dist/, builds packages, styles/*, components/*, and rn-native
pnpm run typecheck  # Strict TypeScript (and Angular ngc) checks across workspace projects
pnpm test           # Runs conformance, registry-schema, CLI, MCP, and rn-native Vitest suites
pnpm run verify     # Runs all mechanical gates below
```

Liquid Glass has its own Vitest project in `packages/conformance/src/liquid-glass`, ported from Glisse. It needs jsdom and the built stylesheet.

When manifests under `styles/`, `components/`, or `native/` change, run `pnpm run build:registry` to refresh `registry/index.json` and `registry/llms.txt`.

## Mechanical gates (`scripts/verify-all.ts`)

| Gate | Script | Checks |
| --- | --- | --- |
| `verify-agent-notes` | `scripts/verify-agent-notes.ts` | Folder, name, status and sections of every note in `.agents/notes/` |
| `verify-docs` | `scripts/verify-docs.ts` | `docs/` holds only the listed files, and none is longer than its limit |
| `verify-md-links` | `scripts/verify-md-links.ts` | Relative markdown links resolve to real files. Archived notes are skipped |
| `verify-package-boundaries` | `scripts/verify-package-boundaries.ts` | Zero-DOM `@monok-ui/core`, no closed global unions in core/tokens, explicit `sideEffects` for CSS |
| `verify-token-contrast` | `scripts/verify-token-contrast.ts` | >= 4.5:1 WCAG AA contrast for interactive color pairs in `styles/*/tokens.json`. Exceptions of the project owner are listed in the script |
| `verify-registry-exports` | `scripts/verify-registry-exports.ts` | Work manifests and `native/manifest.json` exports resolve to built artifacts; `preview` matches `ACCEPTED_WORKS` |
| `verify-manifest-hashes` | `scripts/verify-manifest-hashes.ts` | Source files and SHA-256 digests in `native/manifest.json` match disk |
| `verify-adapter-invariants` | `scripts/verify-adapter-invariants.ts` | `'use client'` on React `.tsx`, `isImeComposing` on Enter/Escape handlers, core memoization, no physical left/right inline styles |
| `verify-works` | `scripts/verify-works.ts` | Prefix isolation, no cross-work imports, Lucide-only icons, and complete `package.json` + `manifest.json` pairs |

## Maturity

Every manifest gives a level for each platform.

| Level | Meaning |
| --- | --- |
| `experimental` | Default until the browser tests pass on that platform |
| `preview` | The browser tests pass there. `ACCEPTED_WORKS` in `scripts/verify-registry-exports.ts` lists these works |
| `stable` | Also checked on real devices and with screen readers, see [NATIVE_ARCHITECTURE.md](./NATIVE_ARCHITECTURE.md#device-checklist). The evidence is in `registry/verifications/` |
| `deprecated` | Kept for a while, with a replacement named |

## Skipped checks

Browser suites (`pnpm run test:browser`), install trial (`test:install`), and picture comparisons are paused until the component redesign. See [KNOWN_ISSUES.md](./KNOWN_ISSUES.md).
