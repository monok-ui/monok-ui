# Contributing to Monok UI

Monok UI is 100% MIT-licensed and open source. Contributions flow through GitHub issues and pull requests with automated CI checks.

## Before you contribute

- Read [AGENTS.md](./AGENTS.md) for architectural invariants and code rules.
- Read [docs/AUTHORING_WORKS.md](./docs/AUTHORING_WORKS.md) to add or update a style or feature component.
- Read [docs/defensive-patterns/README.md](./docs/defensive-patterns/README.md) before changing state machines, controlled props, overlays, or native bridges.
- Check [docs/KNOWN_ISSUES.md](./docs/KNOWN_ISSUES.md) for skipped checks and open items.

## Requirements

- MIT license only; no third-party install scripts in manifests.
- Works live under `styles/<id>/` or `components/<id>/`, never import each other, and prefix all CSS, Angular tags, and native symbols.
- Use Lucide icons only; keep built-in UI text English-only and replaceable via props; preserve RTL layout.
- Keep frameworks and `react-native-svg` as optional peer dependencies.
- Record durable architectural decisions in `.agents/notes/` with an `## Alternatives considered` section.

## Local checks

```sh
pnpm install
pnpm run build
pnpm run typecheck
pnpm test
pnpm run verify
```

If you change any `manifest.json` under `styles/`, `components/`, or `native/`, run `pnpm run build:registry` and commit the updated `registry/index.json` and `registry/llms.txt`.
