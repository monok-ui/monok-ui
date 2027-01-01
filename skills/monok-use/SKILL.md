---
name: monok-use
description: Discover, evaluate, plan, doctor, and safely install Monok UI marketplace components across React Web, Vue Web, Angular, React Native, uni-app, and Light DOM Web Components using @monok-ui/mcp and the monok CLI.
---

# Monok UI — Component Discovery & Safe Adoption (`monok-use`)

Use this workflow whenever a user wants to find, compare, bootstrap, audit, or add UI components from the **Monok UI** open component marketplace.

> **Notice (2027-01-02):** Today's CLI and MCP serve the existing registry. Under [independent styles and feature components](../../.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md), **uni-app** and **Web Components** are paused (no new work), and CLI, MCP, and this skill will be updated in step 7.

## Non-Negotiable Rules

1. **Query before guessing**: Never guess whether a component supports a specific `(design pack × framework × platform)` combination. Monok UI is intentionally **sparse** — always check `@monok-ui/mcp`, `monok search`, or `registry/index.json`.
2. **Respect out-of-scope boundaries**: Charts / data visualization engines, rich-text (WYSIWYG) editors, whole pages, and templates are explicitly out of scope. Compose third-party chart or editor libraries inside Monok layout/overlay containers (`Card`, `Dialog`, `Sheet`, `CodeBlock`).
3. **Preview before writing**: Always run `plan_install` (MCP) or `monok add <name> --dry-run` (CLI) before writing files to inspect files, npm dependencies, native rebuild requirements, and graded fallback semantics.
4. **Never lose user edits**: Always check `monok status`, `monok diff`, or `monok doctor` before upgrading or reinstalling source-distributed components. Without `--yes`, `monok add` stops if a target file has local edits.
5. **Graded visual fallback only**: Visual and motion capabilities may degrade gracefully (e.g. Liquid Glass falling back to translucent solid under Reduce Transparency); never accept silent functional degradation.

No package is published on npm yet. The registry ships inside `@monok-ui/registry-schema`, so both `monok` and `monok-mcp` work outside this repository once linked or installed locally.

## Step-by-Step Workflow

### 0. Bootstrap or audit a project
```sh
monok init --framework react --platform web --design @monok/sculpted-solid
monok doctor
```

### 1. Discover matching components via `@monok-ui/mcp` or CLI
Call `search_components` (MCP) or `monok search <query> --json` (CLI) — both rank exact id/slug/name matches above prefix, contract/pack, and summary matches — with the project's exact target:
- `query`: role or keyword (e.g., `"button"`, `"sheet"`, `"carousel"`, `"approval"`, `"flight"`)
- `framework`: `react | vue | angular | uni-app | react-native | wc | swift | kotlin | css`
- `platform`: `web | h5 | mp-weixin-webview | mp-weixin-skyline | mp-alipay | app-vue-ios | app-vue-android | ios | android`
- `design` *(optional)*: `sculpted-solid`, `editorial`, `liquid-glass`
- `maturity` *(optional)*: `stable | preview | experimental | deprecated`
- `verifiedOnly`: default `true` for production apps; set `false` when exploring community packages.

Use `compare_design_packs` (MCP) to summarize all registered Design Packs, artifact counts, and framework coverage.

### 2. Inspect full manifest & verification records
Call `get_component_manifest({ id })` or run `monok inspect <name>`:
- Check `maturity` and `verificationTier` (`official | curated | verified | community`).
- `preview` means the component passed the acceptance suite in `packages/conformance` on that platform; everything else is `experimental`. Check `ACCEPTED` in [`scripts/verify-registry-exports.ts`](../../scripts/verify-registry-exports.ts) for the current list, and `monok stats` or [`registry/index.json`](../../registry/index.json) for counts. WeChat builds of uni-app components (`uni-app/mp-weixin-webview`) are `experimental` because nobody has run them in WeChat; `uni-app` and `wc` are paused (no new work).
- Inspect independent verification records (including Tahoe Swift 6.3.3 / Xcode 26.6 Simulator `swift test` and Kotlin `android-36 -Werror` JVM checks for `@monok/native-services`).
- Confirm `license === "MIT"` and verify platform boundaries (arbitrary-children overlays remain platform-owned; WeChat MP uses one `<page-container>` `OverlayHost` per page).

### 3. Plan installation impact
Call `plan_install({ id, framework, platform, renderer, capabilities })` or run:
```sh
monok add <name> [--framework <fw>] [--platform <plat>] --dry-run
```
`monok add` accepts a full id or a short name (for example `select` finds `@monok/solid-select`). `--framework` and `--platform` are optional: framework comes from `monok.json` or the app's `package.json` dependencies, and platform defaults to the first one the component supports. `--dry-run` changes nothing and shows the install command. Review `requiresNativeRebuild`, missing capabilities, `fallback`, dependencies, and zero install-script guarantees.

### 4. Install & verify lockfile hygiene
```sh
monok add <name> [--framework <fw>] [--platform <plat>] [--no-install] [--yes]
monok status
monok diff
monok stats --json
monok doctor
```
For package components, `add` installs the package with the app's package manager (`npm`, `pnpm`, `yarn`, or `bun`) with install scripts turned off and prints the import. For source components, it copies files after a SHA-256 check. Both are recorded in `monok.lock`. Pass `--no-install` to leave package installation to the user and print the command. Pass `--yes` to overwrite files the user has edited; without it, `add` stops when an edited file is in the way. `add` also stops when the app's own dependencies are not installed yet, and writes nothing if the install fails.

## Reference Links
- Architecture overview: [ARCHITECTURE.md](../../docs/ARCHITECTURE.md)
- Catalog & roadmap: [COMPONENT_CATALOG.md](../../docs/COMPONENT_CATALOG.md)
- Stability & graduation policy: [ROADMAP_AND_STABILITY.md](../../docs/ROADMAP_AND_STABILITY.md)
- Live static index: [registry/index.json](../../registry/index.json)
- LLM summary catalog: [registry/llms.txt](../../registry/llms.txt)
