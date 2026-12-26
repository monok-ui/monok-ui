# MUI-H-141: `@monok-ui/wc` 72 -> 74 Light DOM Web Components (`duration-badge` & `version-badge`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-duration-badge>` (`packages/wc/src/duration-badge.ts`, `duration-badge-register.ts`) and `<mk-wc-version-badge>` (`packages/wc/src/version-badge.ts`, `version-badge-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added 8 unit tests in `packages/wc/src/wc.test.ts` (179 -> **187** total).

## Key Behaviors
- `<mk-wc-duration-badge>`: mirrors `packages/core/src/machines/duration-format.ts` / `MonokDurationService` (`ms`, `max-units="2"`, `compact`, finite guard with absolute floored magnitude, exact ms `title` and accessible `aria-label` preserving hand-authored attributes, non-destructive `[data-part="label"]` or empty host fallback, and disconnected `attributeChangedCallback` guard).
- `<mk-wc-version-badge>`: mirrors `packages/core/src/machines/semver-2.ts` / `MonokSemverService` (`version`, `data-prerelease="true|false"`, dimmed `+build` metadata when `[data-part="build"]` exists or clean `core(-pre)(+build)` inside `[data-part="label"]`/host, accessible `aria-label` preserving hand-authored values, invalid/missing fallback, and disconnected `attributeChangedCallback` guard).
