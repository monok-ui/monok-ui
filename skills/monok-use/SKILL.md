---
name: monok-use
description: Discover, evaluate, plan, and safely install Monok UI marketplace components across React Web, Vue Web, React Native, and uni-app using @monok-ui/mcp and the monok CLI. Use whenever adding UI components to a project that uses Monok UI.
---

# Monok UI — Component Discovery & Safe Adoption (`monok-use`)

Use this workflow whenever a user wants to find, compare, or add UI components from the **Monok UI** open component marketplace.

## Non-Negotiable Rules

1. **Query before guessing**: Never guess whether a component supports a specific `(design pack × framework × platform)` combination. Monok UI is intentionally **sparse** — always check `@monok-ui/mcp` or `registry/index.json`.
2. **Respect out-of-scope boundaries**: Charts / data visualization engines and rich-text (WYSIWYG) editors are explicitly out of scope. Compose third-party chart or editor libraries inside Monok layout/overlay containers (`Card`, `Dialog`, `Sheet`) instead of searching for Monok chart/editor primitives.
3. **Preview before writing**: Always run `plan_install` (MCP) or `monok add ... --dry-run` (CLI) before writing files to inspect files, npm dependencies, native rebuild requirements, and graded fallback semantics.
4. **Never lose user edits**: Always check `monok status` or `monok diff` before upgrading or reinstalling source-distributed components.
5. **Graded visual fallback only**: Visual and motion capabilities may degrade gracefully (e.g. Liquid Glass falling back to translucent solid under Reduce Transparency); never accept silent functional degradation.

## Step-by-Step Workflow

### 1. Discover matching components via `@monok-ui/mcp`
Call `search_components` with the project's exact target:
- `query`: component role or keyword (e.g., `"button"`, `"sheet"`, `"flight"`)
- `framework`: `react | vue | uni-app | react-native | wc`
- `platform`: `web | h5 | mp-weixin-webview | mp-weixin-skyline | mp-alipay | app-vue-ios | app-vue-android | ios | android`
- `design` *(optional)*: e.g., `sculpted-solid`, `editorial`, `liquid-glass`
- `verifiedOnly`: default `true` for production apps; set `false` when explicitly exploring `community` components like `@community/flight-card`.

Read each candidate's `ai.useWhen`, `ai.avoidWhen`, `verificationTier` (`official | curated | verified | community`), and `matchingTargets`.

### 2. Inspect full manifest & target matrix
Call `get_component_manifest({ id })` (or run `monok inspect <id>`):
- Verify the target implementation's `maturity` (`stable | preview | experimental | deprecated`).
- Confirm `license === "MIT"` and check whether a `behaviorContract` (e.g., `@monok/button@1.0.0`) is satisfied.
- Note platform boundaries (for example, arbitrary-children overlays such as `@monok/solid-sheet` remain platform-owned and use a single `<page-container>` `OverlayHost` on WeChat Mini-Program).

### 3. Plan installation impact
Call `plan_install({ id, framework, platform, renderer, capabilities })` (or run `monok add <id> --framework <fw> --platform <plat> --dry-run`):
- Review `requiresNativeRebuild`: if `true`, explicitly warn the user that an iOS/Android native rebuild (Expo Dev Client / CocoaPods / Gradle / UTS) is required.
- Review `missingRequiredCapabilities` and `missingOptionalCapabilities` plus `fallback` behavior.
- Review target file paths, npm `dependencies`, and `peerDependencies`.
- Confirm zero third-party install scripts are executed.

### 4. Install & verify lockfile hygiene
Run the exact command produced by `plan_install`:
```sh
monok add <id> --framework <fw> --platform <plat> --yes
```
Then verify local integrity and detect any future modifications:
```sh
monok status
monok diff
```

## Reference Links
- Architecture overview: [ARCHITECTURE.md](../../docs/ARCHITECTURE.md)
- Sparse validation catalog: [COMPONENT_CATALOG.md](../../docs/COMPONENT_CATALOG.md)
- Static fixture registry index: [registry/index.json](../../registry/index.json)
