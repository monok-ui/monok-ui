# MUI-P-052: Community Source Template `@community/ai-status-card`

- **Type**: `fr`
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Verification
- Created `registry/sources/ai-status-card/{react-web/AiStatusCard.tsx,react-web/ai-status-card.css,vue-web/AiStatusCard.vue}`, `registry/manifests/ai-status-card.manifest.json`, and `registry/verifications/ai-status-card.react-web.json` with real SHA-256 digests.
- `build:registry` rebuilt clean UTF-8 `registry/index.json` & `llms.txt` (**87 items**).
- `monok validate registry/manifests/ai-status-card.manifest.json` -> `[VALID]`.
- `packages/cli/src/cli.test.ts` (**9/9 PASS**) verifies React/Vue installs and SHA-256 tamper rejection.
