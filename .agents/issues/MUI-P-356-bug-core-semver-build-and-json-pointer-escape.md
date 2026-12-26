# MUI-P-356: Fix Core SemVer 2.0.0 Empty Build Identifiers & RFC 6901 Strict `~` Escapes

- **Status:** closed
- **Closed:** 2026-12-26
- **Commit:** pending-commit
- **Type:** bug
- **Owner:** parent
- **Created:** 2026-12-26

## Scope
Found by Helium Wave 51 (`MUI-H-146`/`MUI-H-147`):
1. Reject empty SemVer 2.0.0 build identifiers (`1.2.3+build..1`, `1.2.3+build.`, `1.2.3+.build`) in `packages/core/src/machines/semver-2.ts`.
2. Reject invalid RFC 6901 `~` escape sequences (`~2`, trailing `~`) in `packages/core/src/machines/json-pointer.ts`.
Add regression assertions to `packages/conformance/src/goal-w69-input-group-spinner.test.ts`.
