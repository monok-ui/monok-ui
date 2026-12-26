# MUI-H-146: Sync `MUI-P-343` SemVer 2.0.0 Trailing `-`/`+` Rejection into `@monok-ui/wc` and `@monok-ui/mp`

- Status: closed
- Type: bug
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Sync the `MUI-P-343` SemVer 2.0.0 trailing `-` and `+` rejection fix (rejecting inputs like `1.2.3-`, `1.2.3+`, `1.2.3-+build`, `V0.0.0-rc.1+`, and empty prerelease/build identifiers such as `1.2.3-alpha..1`, `1.2.3-alpha.`, `1.2.3+build..1`, `1.2.3+build.`, `1.2.3+.build`) into `packages/wc/src/version-badge.ts` and `packages/mp/src/semver-2.ts`. Updated the legacy `V0.0.0-rc.1+` assertion in `packages/mp/src/mp.test.ts` and added regression tests in both `packages/wc/src/wc.test.ts` and `packages/mp/src/mp.test.ts`.
