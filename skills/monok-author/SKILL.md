---
name: monok-author
description: Author a brand-new Monok UI marketplace component or Design Pack from scratch with zero-DOM @monok-ui/core behavior contracts, 3-tier scoped tokens, WCAG AA contrast compliance, declarative monok.manifest.json, and verification checks.
---

# Monok UI — Component & Design Pack Authoring (`monok-author`)

Use this workflow when authoring a new component (e.g. `@community/flight-card`) or a new Design Pack (e.g. `@studio/swiss-industrial`) for the Monok UI open component marketplace.

## Architectural Invariants (Must Hold)

1. **Inward dependency flow only**: Never edit `@monok-ui/core` or `@monok-ui/tokens` to register a marketplace component or add a closed design-language union (`ThemePresetName`, etc.). Third-party components live independently and consume published headless contracts.
2. **Zero-DOM `@monok-ui/core`**: Shared behavior contracts compile with `lib: ["ES2022"]` only — zero `window`, `document`, `HTMLElement`, framework imports, or visual fields (`variant`, `size`, `doneDurationMs`).
3. **No full-component Style IR**: Author idiomatic BEM CSS (with MP transforms) for Web/uni-app and idiomatic StyleSheet / Reanimated code for React Native.
4. **Three-tier scoped tokens**:
   - App/Environment tier: `--mk-app-accent`, `--mk-app-font`, `--mk-app-direction`
   - Design Pack tier: `--mk-<design>-*` scoped under `[data-mk-design="<design>"][data-mk-mode="light|dark"]` so multiple Design Packs coexist on the same page without CSS variable collisions
   - Component tier: `--mk-<design>-<component>-*`
5. **WCAG AA contrast >= 4.5:1**: Interactive label surfaces (`actionBackground`/`actionTop`/`actionBottom` vs `actionForeground`, `successBackground` vs `successForeground`, `inkTop`/`inkBottom` vs `inkForeground`) must achieve `>= 4.5:1` contrast (keep decorative `accent` separate from `actionBackground`).
6. **Native service boundary**:
   - Never bundle private copies of shared Swift/Kotlin native modules inside a visual component.
   - Declare `nativeCapabilities.required` / `nativeCapabilities.optional`, `requiresNativeRebuild`, and graded `fallback` semantics against shared app-level native services (`Haptics`, data-driven `ActionSheet`, etc.).
   - Arbitrary-children containers (`<Sheet><Form /></Sheet>`) stay owned by each platform's view tree (on WeChat MP, mount via the single page-level `<page-container>` `OverlayHost`).
7. **MIT License & Supply-Chain Safety**: All marketplace manifests must declare `"license": "MIT"`, safe relative file paths (no `..` or absolute paths), SHA-256 hashes for copied source files, and **zero** install scripts (`installScript`, `postinstall`, `scripts` are rejected).
8. **Scope boundary**: Do not author charting/data-viz engines or WYSIWYG rich-text editors as Monok marketplace items.

## Authoring Checklist

### Step 1: Choose contract & target scope
- Reuse an existing `@monok-ui/core` behavior contract (`@monok/button`, `@monok/switch`, `@monok/sheet`, `@monok/tabs`) when building an interactive primitive.
- Omit `behaviorContract` for novel community display/domain widgets (e.g. `@community/flight-card`), while still ensuring keyboard accessibility and clean controlled/uncontrolled props.
- Declare **only** the concrete `(framework × platform × renderer)` implementations you actually built and tested — never use Cartesian capability arrays.

### Step 2: Implement renderer & scoped styling
- **Web (React/Vue)**: Add `'use client'` on React client entrypoints; avoid top-level `window`/`document` reads or `Math.random()` IDs; use shared `@monok-ui/dom` `OverlayManager` for overlays; keep `"sideEffects": ["**/*.css", "**/*.wxss", "**/register.js"]` in `package.json` when shipping styles or WC registrations.
- **uni-app**: Split sub-targets explicitly (`h5`, `mp-weixin-webview`, `mp-weixin-skyline`, `mp-alipay`, `app-vue-ios`, `app-vue-android`); do not globally convert `px` to `rpx`; use `hover-class` for crisp press feedback.
- **React Native**: Use idiomatic `Pressable`/`StyleSheet`/Reanimated worklets; guard optional native services so missing native bridges degrade cleanly.

### Step 3: Author `monok.manifest.json` with mandatory `ai` metadata
Include every required field validated by `@monok-ui/registry-schema`:
- `schemaVersion: "1"`, scoped `id` (`@scope/name`), `name`, semver `version`, `kind`, `license: "MIT"`, `author`
- `ai`: non-empty `summary`, non-empty `useWhen[]`, non-empty `avoidWhen[]`, and optional `composition[]`
- `implementations[]`: concrete `target`, `distribution` (`source | package | uni-module`), `maturity` (`experimental | preview | stable | deprecated`), `files[]` with SHA-256 hashes (or `package` ref), `dependencies`, `nativeCapabilities`

### Step 4: Validate & verify before opening a PR
1. Validate your manifest with the CLI or MCP `validate_manifest`:
   ```sh
   monok validate ./monok.manifest.json
   ```
2. Verify token contrast and package boundaries:
   ```sh
   pnpm exec tsx scripts/verify-token-contrast.ts
   pnpm exec tsx scripts/verify-package-boundaries.ts
   ```
3. Run behavior conformance and dry-run installation:
   ```sh
   monok add @scope/your-component --framework react --platform web --dry-run
   ```

## Reference Links
- Architecture overview: [ARCHITECTURE.md](../../docs/ARCHITECTURE.md)
- Defensive runtime patterns: [docs/defensive-patterns/README.md](../../docs/defensive-patterns/README.md)
- Example community manifest: [flight-card.manifest.json](../../registry/manifests/flight-card.manifest.json)
