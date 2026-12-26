# MUI-H-131: `@monok-ui/wc` 68 -> 70 Light DOM Web Components milestone (`slug-preview` & `page-slice`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-slug-preview>` (`packages/wc/src/slug-preview.ts`, `slug-preview-register.ts`) and `<mk-wc-page-slice>` (`packages/wc/src/page-slice.ts`, `page-slice-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added 8 unit tests in `packages/wc/src/wc.test.ts` (163 -> **171** total).

## Key Behaviors
- `<mk-wc-slug-preview>`: mirrors `packages/core/src/machines/slug-utils.ts` (`slugifyMonok`, `sanitizeMonokFilename`, `formatMonokSlugPreview`), attributes `source`, `prefix="/"` (explicit `prefix=""` omits prefix), and `max-length="64"`, updates empty `[data-part="value"]` or empty host fallback, preserves existing host children when `source` is empty, and guards disconnected `attributeChangedCallback`.
- `<mk-wc-page-slice>`: mirrors `packages/core/src/machines/chunk-pager.ts` (`computeMonokPageSlice`, `formatMonokPageSlice`), attributes `total`, `page`, and `page-size`, applies finite/non-negative clamping, formats `"11–20 of 42"` or `"0 of 0"`, sets `role="status"` (preserving hand-authored `role`), updates empty `[data-part="label"]` or empty host fallback, and guards disconnected `attributeChangedCallback`.
