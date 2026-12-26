# MUI-H-136: `@monok-ui/wc` 70 -> 72 Light DOM Web Components (`csv-preview` & `quota-ratio`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-csv-preview>` (`packages/wc/src/csv-preview.ts`, `csv-preview-register.ts`) and `<mk-wc-quota-ratio>` (`packages/wc/src/quota-ratio.ts`, `quota-ratio-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added 8 unit tests in `packages/wc/src/wc.test.ts` (171 -> **179** total).

## Key Behaviors
- `<mk-wc-csv-preview>`: mirrors `packages/core/src/machines/csv-safe.ts` / `MonokCsvEscapeService` (OWASP single-quote prefix before ASCII `= + - @ \t \r \n` and full-width `＝ ＋ － ＠`, RFC 4180 double-quote escaping), attributes `value` and `neutralize` (default `true`), updates empty `[data-part="output"]` or empty host fallback, preserves existing host children when `value` attribute is absent, and guards disconnected `attributeChangedCallback`.
- `<mk-wc-quota-ratio>`: mirrors `packages/core/src/machines/ratio-clamp.ts` (`value`, `min`, `max`, `low`, `high`, `optimum`), applies finite clamping, sets `role="meter"` (preserving hand-authored `role`), `data-status="optimum|suboptimum|even-less-good"`, `data-percent`, `--mk-ratio-pct`, updates `[data-part="fill"]` logical `inlineSize` and empty `[data-part="value"]` non-destructively, and guards disconnected `attributeChangedCallback`.
