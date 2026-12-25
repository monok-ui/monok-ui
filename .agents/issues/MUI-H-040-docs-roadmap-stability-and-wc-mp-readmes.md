# MUI-H-040: Roadmap & Stability Policy + `@monok-ui/wc` & `@monok-ui/mp` README Sync

- **Type**: `docs`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Created `docs/ROADMAP_AND_STABILITY.md` covering Monok UI's transparent maturity lifecycle (`experimental` -> `preview` -> `stable` -> `deprecated`), verified Wave 22 registry snapshot totals (**101** manifests: `96` official, `2` verified, `3` community; `207` preview, `24` experimental, `0` stable today), platform matrix status across Web/RN/uni-app/iOS/Android/WC, scope boundaries, and next milestones (physical devices, Gradle/UTS CI, Web interop & a11y graduation, community ecosystem).
- Synced `packages/wc/README.md` to **32** Light DOM elements (adding `error-summary`, `kbd-shortcut`, `wizard`, `metric-tile`, `steps-bar`, and `history-controls`), updated usage snippets, and linked both standalone HTML interop demos.
- Synced `packages/mp/README.md` to **38** easycom Vue 3 SFC templates and documented `wizard`, `selection`, `number-format`, and `date-range` exports and usage examples.

## Verification
- `pnpm exec tsx scripts/verify-md-links.ts` passed.
