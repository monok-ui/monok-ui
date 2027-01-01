# Agent Note: Styling Strategy — Token Compiler + Dual Native Styling Engines (Replacing Full Component Style IR)

Status: implemented
Archived: 2027-01-02

Formerly ADR-001. Tokens from one source still hold. Each style now has its own prefixed classes, see [independent styles and feature components](../../implemented/architecture/2027-01-02-independent-styles-and-feature-components.md).

> **Correction (2027-01-02):** Section 2.B below states that components use hand-written BEM classes in `packages/styles/src/components/`. In fact, the existing CSS sources live in `design-packs/*/src/styles` (and inside `design-packs/editorial/scripts/build.ts` for Editorial), they use `[data-scope][data-part]` selectors, and `packages/styles` only copies the built Sculpted Solid files (`packages/styles/scripts/copy-assets.ts`). Under [independent styles and feature components](../../implemented/architecture/2027-01-02-independent-styles-and-feature-components.md), new works own their own prefixed classes (`mk-<prefix>-*`) instead of `[data-mk-design] [data-scope][data-part]`. The historical text below is kept unchanged.

- **Status**: Accepted (Supersedes initial prototype full-component Style IR in `@monok-ui/style-compiler`)
- **Date**: 2026-12-25
- **Context**: Monok UI targets **70+ flagship-quality components** across **Web frameworks (React / Vue / Angular / Svelte / Solid / WC)**, **Mini-Programs (uni-app / Taro)**, and **React Native (JS + Native Swift/Kotlin)** with zero-blur sculpted aesthetics (`Crisp`, `Matte`, `Warm`).

---

## 1. Problem With Full Component Style IR at 70+ Component Scale

An early prototype compiled unified TypeScript component recipes (`IRStyleBlock`) into both Web CSS (`[data-scope][data-part]`) and React Native `containerStyle` / `textStyle`. While elegant for `Button` and `Switch`, scaling this to 70+ components across Web + Mini-Programs + RN fails in four fundamental ways:

1. **Structural Rendering Divergence**: Sculpted solid craft relies on Web `linear-gradient`, `inset box-shadow` rim highlights, and `::before` inset hairlines. React Native `StyleSheet` cannot represent `linear-gradient` or `inset` shadows without distinct View/SVG/native composition, nor pseudo-elements.
2. **Interaction & Animation Divergence**: Web uses `:hover`, `:focus-visible`, `:active`, CSS transitions; WeChat Mini-Programs require flat BEM classes + `hover-class` props + `<button>::after` border resets (and break on `@layer` and complex attribute combinators); RN drives press/stretch/drag animations in JS/Reanimated `useAnimatedStyle`.
3. **Escape-Hatch Explosion**: Complex components (`Select`, `Slider`, `Sheet`, `ListGroup`, `Toast`, `DatePicker`) devolve into 70% `$web`, `$mp`, `$rn` escape hatches inside TS objects, losing CSS IDE autocomplete, linting, PostCSS tooling, and RN readability.
4. **Multi-Slot Text Splitting**: Simple auto-splitting (`splitNativeStyle`) breaks down on multi-slot components (`ListItem` with icon + title + subtitle + trailing value + badge) where explicit per-slot RN styling is clearer and safer.

---

## 2. Decision

We adopt **Single-Source Token Compilation + Two Native Styling Engines**:

### A. Single-Source Design Token Compiler (`@monok-ui/tokens`)
All visual invariants (3 presets `crisp | matte | warm` × `light | dark`, semantic surfaces, primary/success/amber/violet ramps, radii, spacing, elevation specs, spring physics) live in one typed TypeScript source and compile into **4 native targets**:

1. `tokens.web.css` — `:root` & `[data-monok-theme][data-monok-mode]` CSS Custom Properties inside `@layer monok.tokens`.
2. `tokens.mp.wxss` — `page` & `.mk-theme-{preset}-{mode}` variables compatible with WeChat/Alipay/Douyin WXSS (no `@layer`).
3. `tokens.rn.ts` — Strongly-typed JS theme objects with concrete hex/rgba values, `shadow*` + Android `elevation`, `borderCurve: 'continuous'`, and Reanimated `{ damping, stiffness, mass }` spring configs.
4. `tokens.native.json` — Compact `NativeThemePayload` schema deserialized directly by our shared Swift (`MonokNativeCore`) and Kotlin (`monok-native-core`) native components.

Plus a runtime/build-time **Brand Theme Deriver** (`createMonokTheme({ primary, radius, preset })`) that automatically computes sculpted `primaryTop` (lighter sheen), `primaryBottom` (deeper base), `primarySoft` (low-saturation tint), and WCAG AA foreground text contrast across all targets.

### B. Styling Engine 1 — Hand-Crafted BEM CSS + PostCSS Mini-Program Transform (`@monok-ui/styles`)
- Write **1 clean, idiomatic `.css` file per component** (`packages/styles/src/components/{name}.css`) using flat BEM class names:
  - Block: `.mk-btn`
  - Element: `.mk-sw__track`, `.mk-sw__thumb`, `.mk-list__row`
  - Modifier / State: `.mk-btn--primary`, `.mk-btn--md`, `.mk-is-checked`, `.mk-is-pressed`, `.mk-is-disabled`
- **Web output** (`dist/web/all.css` + tree-shakeable `dist/web/{component}.css`): Wrapped in `@layer monok.components`, uses CSS Logical Properties (`padding-inline`, `inset-inline`), supports `:hover`, `:focus-visible`, `:active`, and `prefers-reduced-motion`. Shared identically across **React, Vue, Angular, Svelte, Solid, Web Components, Electron, Tauri**.
- **Mini-Program output** (`dist/mp/all.wxss` + `dist/mp/{component}.wxss`): Automatically derived by a tiny PostCSS transform:
  - Unwraps `@layer`;
  - Strips `:hover` and `:focus-visible` selectors;
  - Mirrors `:active` rules to `.mk-is-pressed` (for `<view hover-class="mk-is-pressed">`);
  - Appends optional component-specific MP fixes (`mp-overrides/{name}.wxss`, e.g., `<button>::after { border: none }`);
  - Optional `px → rpx` scaling build preset.

### C. Styling Engine 2 — Idiomatic React Native Styles (`@monok-ui/react-native`)
- RN components consume `tokens.rn.ts` directly via `StyleSheet` + `useMemo` + optional Reanimated `useAnimatedStyle`.
- Explicit `styles={{ root, track, thumb, label }}` slot override API on every component.
- Full native craft freedom: `borderCurve: 'continuous'`, `StyleSheet.hairlineWidth`, subtle top-rim `<View>` highlights, and native Swift/Kotlin views consuming `NativeThemePayload`.

---

## 3. Consequences

- **Only 2 styling implementations per component** still serve **8+ frameworks and platforms** (Web + Mini-Programs share 1 CSS source; RN has 1 idiomatic native style source).
- **Zero leaky-abstraction friction** at 70+ components; full CSS & TypeScript IDE ergonomics restored.
- **100% platform visual craft** achieved on Web, uni-app/MP, and RN (including real Swift/Kotlin native components).
- **Migration Action**: Refactor existing prototype `packages/style-compiler` into a focused token compiler + PostCSS MP CSS pipeline before Phase 2 expansion.

## Alternatives considered

A style language for whole components, compiled to every platform, was tried first and [rejected](../../rejected/architecture/2026-12-26-full-component-style-ir.md). Section 1 gives the reasons.
