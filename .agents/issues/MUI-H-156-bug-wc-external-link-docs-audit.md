# MUI-H-156: Audit `packages/wc/src/external-link.ts` vs `packages/core/src/machines/external-link-rel.ts`

- **Status:** closed
- **Commit:** pending-commit
- **Type:** bug
- **Owner:** helium-wave52
- **Created:** 2026-12-26

## Scope
- Audit `packages/wc/src/external-link.ts` against `packages/core/src/machines/external-link-rel.ts`.
- Document the intentional `strip-referrer` default difference clearly inside `packages/wc/README.md`.
- Check edge cases such as uppercase `JAVASCRIPT:`, whitespace/control-char padded `  javascript:`, and `resolvedRel` getter vs `syncState()` merging; fix real bugs and add regression tests in `packages/wc/src/wc.test.ts`.
