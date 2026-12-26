# MUI-P-363: Core `etag` (`141` Subpaths) & Defensive Patterns Section 14

- **Status:** closed
- **Closed:** 2026-12-26
- **Commit:** 227c34e
- **Type:** fr
- **Owner:** parent
- **Created:** 2026-12-26

## Scope
Mirror `MonokETagService` (#40) in zero-DOM ES2022 `packages/core/src/machines/etag.ts` (`parseETag`, `matchesETagWeak`, `matchesIfNoneMatch`) and document the 3 real bugs caught during Waves 69閳?0 inside `docs/defensive-patterns/README.md`.
