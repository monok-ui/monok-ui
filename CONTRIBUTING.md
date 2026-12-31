# Contributing to Monok UI

Welcome! **Monok UI** is a 100% MIT-licensed, AI-native, open-source cross-platform component marketplace.

## Before You Contribute

- Read [`AGENTS.md`](./AGENTS.md) for the rules and [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for the architecture and scope (**charts/data-viz engines and rich-text WYSIWYG editors are explicitly out of scope**).
- Read [`skills/monok-author/SKILL.md`](./skills/monok-author/SKILL.md) when adding a component or Design Pack.
- Check [`docs/defensive-patterns/README.md`](./docs/defensive-patterns/README.md) for hard-won runtime, IME, SSR, mini-program, and native gotchas.

## Workflow

1. Track changes via an issue under `.agents/issues/` (or GitHub Issue Form under [`.github/ISSUE_TEMPLATE/`](./.github/ISSUE_TEMPLATE/)).
2. Keep `@monok-ui/core` strictly zero-DOM (`lib: ["ES2022"]`) with memoized derived arrays inside `projectSnapshot`.
3. Scope every Design Pack under `[data-mk-design="<design>"]` with `--mk-<design>-*` tokens; enforce WCAG 2.1 AA `>= 4.5:1` on interactive surfaces.
4. Keep every marketplace manifest `license: "MIT"`, zero install scripts, safe relative paths, and accurate `package.name` / `package.subpath`.
5. Before opening a PR, run the checks your change affects. CI runs all of these:

```sh
pnpm run build
pnpm run build:registry
pnpm run typecheck
pnpm test
node website/smoke-check.mjs
pnpm run verify
```

`pnpm run verify` enforces **5 mechanical gates**:
- `verify-agent-notes`
- `verify-md-links`
- `verify-package-boundaries`
- `verify-token-contrast`
- `verify-registry-exports`

## Native Changes (`native/ios`, `native/android`)

- Share pure Swift (`MonokNativeCore`) and pure Kotlin (`monok.core`) source; never embed duplicate native copies inside marketplace visual components.
- Verify Swift via `swift test` and `xcodebuild -destination 'generic/platform=iOS Simulator' build`, and Kotlin via `kotlinc -jvm-target 17 -Werror` against `android-36/android.jar` + `MonokNativeCoreJvmSmoke.kt`.
- Keep native maturity at `preview` until verified on a physical device.
