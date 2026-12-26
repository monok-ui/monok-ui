# MUI-H-126: `@monok-ui/wc` 66 -> 68 Light DOM Web Components (`masked-value` & `queue-status`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-masked-value>` (`packages/wc/src/masked-value.ts`, `masked-value-register.ts`) and `<mk-wc-queue-status>` (`packages/wc/src/queue-status.ts`, `queue-status-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added 8 unit tests in `packages/wc/src/wc.test.ts` (163 total).

## Key Behaviors
- `<mk-wc-masked-value>`: attributes `value`, `kind="last4|email|secret"` (default `secret`), and `revealed`; redacts identically to `MonokPrivacyMaskService`, toggles raw vs masked inside empty `[data-part="display"]` or host fallback, preserves existing children when `value` is empty, and guards disconnected `attributeChangedCallback`.
- `<mk-wc-queue-status>`: attributes `completed`, `total`, and `failed`; sets `role="status"` (unless hand-authored), `data-has-failures="true|false"`, clamps non-finite/negative/out-of-range counts, updates empty `[data-part="label"]` or host fallback, and guards disconnected `attributeChangedCallback`.
