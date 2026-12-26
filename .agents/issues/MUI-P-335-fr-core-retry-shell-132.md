# MUI-P-335: Core 130 → 132 — `retry-after` & `shell-quote` Zero-DOM Subpaths

- **Status:** closed
- **Type:** fr
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** d9aa8e8

## Scope
Add zero-DOM ES2022 `retry-after.ts` (`parseRetryAfterMs` supporting `delta-seconds` and HTTP-date with clock-skew clamping) and `shell-quote.ts` (`quotePosixArg`, `quotePowerShellArg`, `stripControlChars`).
