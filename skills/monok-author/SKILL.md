---
name: monok-author
description: Author a brand-new Monok UI marketplace component or Design Pack from scratch with zero-DOM @monok-ui/core behavior contracts, 3-tier scoped tokens, RTL logical CSS, forced-colors HCM, WCAG AA contrast compliance, declarative monok.manifest.json, and all 6 mechanical verification gates.
---

# Monok UI — Component & Design Pack Authoring (`monok-author`)

Use this workflow when authoring a new component (e.g. `@community/flight-card`) or a new Design Pack for the Monok UI open component marketplace.

## Architectural Invariants (Must Hold)

1. **Inward dependency flow only**: Never edit `@monok-ui/core` or `@monok-ui/tokens` to register a marketplace component or add a closed design-language union.
2. **Zero-DOM `@monok-ui/core`**: Shared behavior contracts compile with `lib: ["ES2022"]` only — zero `window`, `document`, `HTMLElement`, framework imports, or visual fields.
3. **Memoize projected arrays**: `kernel.ts` `shallowValueEqual` compares 1-level array elements with `Object.is`. Any machine returning derived arrays (`days`, `cells`, `visibleNodes`, `columns`) MUST memoize them inside `projectSnapshot` to prevent React 19 `useSyncExternalStore` update loops.
4. **IME composition safety**: Guard keyboard `Enter`/`Escape`/typeahead handlers with `isImeComposing(event)` (`isComposing || nativeEvent?.isComposing || keyCode === 229`).
5. **Three-tier scoped tokens, RTL & Forced-Colors**: `--mk-app-*`, `--mk-<design>-*`, and `--mk-<design>-<component>-*` under `[data-mk-design="<design>"][data-mk-mode="light|dark"]`. Use CSS logical properties (`inset-inline-*`, `padding-inline`, `margin-inline-*`, `border-inline-*`, `text-align: start`), ship `@media (forced-colors: active)` system-color fallbacks, and meet WCAG 2.1 AA `>= 4.5:1`. Compare Design Pack parity with `diffDesignPackTokens` from `@monok-ui/tokens`.
6. **Native service boundary**:
   - Attach `UIAlertController.presentationController?.delegate` *before* calling `present(...)` on iOS.
   - Convert CSS `#RRGGBBAA` → Android `#AARRGGBB` in Kotlin theme payload parsers.
   - Avoid deprecated `HapticFeedbackConstants.FLAG_IGNORE_GLOBAL_SETTING` (call `view.performHapticFeedback(constant)`).
   - Never bundle private copies of `MonokNativeCore` inside visual components.
7. **MIT License & Supply-Chain Safety**: `"license": "MIT"`, safe relative paths, SHA-256 hashes for copied source files, and **zero** install scripts.
8. **Scope boundary**: Do not author charting/data-viz engines or WYSIWYG rich-text editors as Monok marketplace items.

## Authoring Checklist

1. Reuse an existing `@monok-ui/core` contract when applicable; declare only the concrete `(framework × platform × renderer)` implementations actually built and tested.
2. For Web Light DOM WC elements, never mutate framework-owned child DOM nodes while disconnected or inside `connectedCallback` (guards SSR/hydration).
3. Keep `"sideEffects": ["**/*.css", "**/*.wxss", "**/*register.js"]` on packages exporting styles or WC registrations.
4. Author `monok.manifest.json` with `schemaVersion: "1"`, `license: "MIT"`, non-empty `ai` metadata (`summary`, `useWhen`, `avoidWhen`), and accurate `package.name`/`package.subpath`.
5. Validate with all 6 mechanical gates + dry-run install:
   ```sh
   monok validate ./monok.manifest.json
   pnpm run build:registry
   monok stats --json
   pnpm run verify
   monok add @scope/your-component --framework react --platform web --dry-run
   ```
   `pnpm run verify` runs `verify-agent-notes`, `verify-md-links`, `verify-package-boundaries`, `verify-token-contrast`, `verify-registry-exports`, and `verify-manifest-hashes`.

## Reference Links
- Architecture overview: [ARCHITECTURE.md](../../docs/ARCHITECTURE.md)
- Defensive runtime patterns: [docs/defensive-patterns/README.md](../../docs/defensive-patterns/README.md)
- Native architecture & Tahoe workflow: [docs/NATIVE_ARCHITECTURE.md](../../docs/NATIVE_ARCHITECTURE.md)
- Example community manifests: [flight-card.manifest.json](../../registry/manifests/flight-card.manifest.json), [ai-status-card.manifest.json](../../registry/manifests/ai-status-card.manifest.json), [metric-tile.manifest.json](../../registry/manifests/metric-tile.manifest.json)
