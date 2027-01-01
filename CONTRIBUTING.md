# Contributing to Monok UI

Welcome! **Monok UI** is a 100% MIT-licensed, open-source cross-platform component marketplace.

> **Migration notice (2027-01-02):** The project owner accepted [independent styles and feature components](./.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md). No code has moved yet. Existing packages under `packages/` and `design-packs/` get fixes only and follow the existing `data-scope`/`data-part` and `--mk-<design>-*` rules until step 7. `packages/mp`, `packages/wc`, and `native/bridges/uni-native` get no new work. A new authoring guide replaces [`skills/monok-author/SKILL.md`](./skills/monok-author/SKILL.md) after step 3.

## Before You Contribute

- Read [`AGENTS.md`](./AGENTS.md) for standing orders and scope boundaries (**charts / data-viz engines, rich-text WYSIWYG editors, whole pages, and templates are out of scope**).
- Read [`skills/monok-author/SKILL.md`](./skills/monok-author/SKILL.md) for existing packs (to be updated after step 3).
- Check [`docs/defensive-patterns/README.md`](./docs/defensive-patterns/README.md) for hard-won runtime, IME, SSR, mini-program, and native gotchas.

## Workflow

1. Track changes via an issue under `.agents/issues/` (or GitHub Issue Form under [`.github/ISSUE_TEMPLATE/`](./.github/ISSUE_TEMPLATE/)).
2. Keep `@monok-ui/core` strictly zero-DOM (`lib: ["ES2022"]`) with memoized derived arrays inside `projectSnapshot`.
3. For existing Design Packs, keep tokens scoped under `[data-mk-design="<design>"]` with `--mk-<design>-*`; for new works, follow the prefix rules in the accepted note. Enforce WCAG 2.1 AA `>= 4.5:1` on interactive surfaces.
4. Keep every marketplace manifest `license: "MIT"`, zero install scripts, safe relative paths, and accurate `package.name` / `package.subpath`.
5. Run the local verification suite before opening a PR:

```sh
pnpm run build
pnpm run build:registry
pnpm run typecheck
pnpm test
node website/smoke-check.mjs
pnpm run verify
```

`pnpm run verify` enforces **7 mechanical gates**:
- `verify-agent-notes`
- `verify-md-links`
- `verify-package-boundaries`
- `verify-token-contrast`
- `verify-registry-exports`
- `verify-manifest-hashes`
- `verify-adapter-invariants`

## Native Changes (`native/ios`, `native/android`)

- Share pure Swift (`MonokNativeCore`) and pure Kotlin (`monok.core`) source for system services; never embed duplicate copies of `MonokNativeCore` inside visual works. Works may add their own prefixed native views for React Native per the accepted note.
- Verify Swift via `swift test` and `xcodebuild -destination 'generic/platform=iOS Simulator' build`, and Kotlin via `kotlinc -jvm-target 17 -Werror` against `android-36/android.jar` + `MonokNativeCoreJvmSmoke.kt`.
- Keep `@monok/native-services` at `experimental`. `preview` is only for entries in `ACCEPTED` in `scripts/verify-registry-exports.ts`.
- `native/bridges/uni-native` is paused (no new work).
