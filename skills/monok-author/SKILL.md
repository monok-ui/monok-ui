---
name: monok-author
description: Author or update an independent Monok UI style or feature component across React, Vue, Angular, and React Native.
---

# Authoring Monok UI Works

Read [docs/AUTHORING_WORKS.md](../../docs/AUTHORING_WORKS.md) and [AGENTS.md](../../AGENTS.md) before creating or editing a work under `styles/` or `components/`.

## Workflow

1. Choose `styles/<id>/` (multi-component style) or `components/<id>/` (single feature component) with a unique lowercase kebab-case `prefix`.
2. Author `SPEC.md`, `manifest.json` (`schemaVersion: "2"`, MIT license, `ai` metadata per component), and `package.json` (optional framework & `react-native-svg` peerDeps, `sideEffects: ["**/*.css"]`, `"build": "monok-build"`).
3. Implement on React first (or React Native if native-backed), prefixing all CSS (`mk-<prefix>-*`, `--mk-<prefix>-*`), Angular tags (`<mk-<prefix>-*>`), and native symbols (`Monok<Prefix>*`).
4. Use Lucide icons only, centralize English default text in `src/shared/`, use logical CSS properties for RTL, and share `@monok-ui/dom`'s `OverlayManager`.
5. Run `pnpm run build`, `pnpm run build:registry`, `pnpm run typecheck`, `pnpm test`, and `pnpm run verify`.
