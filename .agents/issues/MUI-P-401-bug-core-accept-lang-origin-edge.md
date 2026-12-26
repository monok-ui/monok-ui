# MUI-P-401 — Fix upstream `accept-language.ts` & `safe-origin.ts` edge cases in `@monok-ui/core`

- **Type:** bug
- **Status:** closed
- **Owner:** parent
- **Commit:** pending-commit

## Summary
Resolved all edge cases surfaced by Helium Wave 56 (`MUI-H-180`):
1. `packages/core/src/machines/accept-language.ts`: reject duplicate `q=` params, check all BCP-47 ancestor prefixes against `q=0` exclusions (`*, zh-Hant;q=0` now excludes `zh-Hant-TW`), and break equal quality + specificity ties by header order.
2. `packages/core/src/machines/safe-origin.ts`: validate IPv6 RFC 4291 group/compression rules (`[::::]`, `[1::2::3]`, >8 groups rejected), reject leading-zero ports (`:0443`), reject leading/trailing hyphens & >63-char DNS labels, and reject out-of-range IPv4 literals (`999.999.999.999`).
