# Monok UI — Architecture

Monok UI is a 100% MIT-licensed, open-source component marketplace and runtime ecosystem. The project owner accepted a new architecture on 2027-01-02; the full rationale, trade-offs, and rules live in [independent styles and feature components](../.agents/notes/implemented/architecture/2027-01-02-independent-styles-and-feature-components.md). This page summarizes the target architecture and states clearly where the code stands today.

**Scope boundary**: Charts / data visualization engines, rich-text (WYSIWYG) editors, whole pages, and templates are out of scope. A feature component is at most one section of a page.

---

## 1. Two Kinds of Work

| Kind | What it is | Example |
| --- | --- | --- |
| **Style** | A set of components designed together | Liquid Glass, Sculpted Solid |
| **Feature component** | One component for one situation, with its own design | PlayerCard |

Both are called a **work**. Every work is independent:

- It owns its structure, API, styles, motion, and component list. There is no base component and no default style.
- It never imports another work. Shared behavior comes from optional tools (section 3), never from another work.
- It leaves the rest of the page alone by prefixing CSS classes, variables, and keyframes (`mk-<prefix>-*`, `--mk-<prefix>-*`), Angular tags (`<mk-<prefix>-*>`), and Swift/Kotlin names (`Monok<Prefix>*`).
- It works alone without a Monok provider around the app.
- It ships as one npm package per work, with one entry per platform and per-component subpaths (for example `@monok-ui/liquid-glass/react` and `@monok-ui/liquid-glass/react/button` once migrated). Frameworks are optional peer dependencies.

---

## 2. Dependency Direction

```text
Market  →  works  →  optional tools
```

- **Market**: Static/edge catalog, search, filters (by kind, platform, and purpose), MCP server, `llms.txt`, and Agent Skills.
- **Works**: Independent styles and feature components. They never import each other.
- **Optional tools**: Shared packages under `packages/` that a work may use when they help, or skip when they do not.

Core packages never know which works or styles exist. Do not add closed global unions for component names or design language IDs to `@monok-ui/core` or `@monok-ui/tokens`.

---

## 3. Optional Tools and the Shared `OverlayManager`

Only code that is hard to get right stays in shared tools:

| Tool | Role | Status today |
| --- | --- | --- |
| `@monok-ui/core` | Zero-DOM (`lib: ["ES2022"]`) state machines | Exists in `packages/core/` |
| `@monok-ui/dom` | Keyboard, focus, positioning, and overlays (stops writing `data-scope`/`data-part` once old packages are removed) | Exists in `packages/dom/` |
| `@monok-ui/adapters` | Per-framework bindings connecting `core` and `dom` (`./react`, `./vue`, `./angular`, `./react-native`) without styles or provider assumptions | Exists in `packages/adapters/` |
| `@monok-ui/tokens` and `@monok-ui/build` | Token compiler and shared build-time helpers (`withoutDir`) | Exist in `packages/tokens/` and `packages/build/` |

**One exception is not optional.** Overlays from all works must share one `OverlayManager`, so Escape closes only the top overlay and focus traps do not fight. It is stored on `document` under `Symbol.for('monok-ui.overlay-manager')`, so separate installed versions of `@monok-ui/dom` share one manager.

---

## 4. Platforms and Authoring Rules

- **Target platforms**: **React**, **Vue**, **Angular**, and **React Native** (minimum React Native version rises from `0.73` to `0.79` for package `exports`; `packages/react-native/package.json` still declares `>=0.73.0` today).
- **Deferred / excluded**: **uni-app** and **Web Components** are put off and removed from this checkout. **HarmonyOS** is not a target.
- **Platform order**: A work starts on one platform (React, or React Native when it depends on native code). It moves to the other platforms only after the project owner approves its look there.
- **Layout by width**: Overlays adapt to window width; in-page parts adapt to container width. Never branch layout on device kind. Touch or mouse changes only hit areas and hover effects.
- **Icons**: Lucide only (`lucide-react`, `@lucide/vue`, `@lucide/angular`, `lucide-react-native`). No hand-drawn icon SVGs, view shapes, or glyph characters.
- **Text**: English built-in text only, kept in one place per work and replaceable through props. Right-to-left layout stays supported.
- **Accessibility & contrast**: Keyboard navigation, screen-reader semantics, reduced motion, and >= 4.5:1 WCAG AA text contrast on every platform a work names.

---

## 5. Native Code

- **Shared system services (`native/`)**: Pure Swift (`MonokNativeCore`) and pure Kotlin (`monok.core`) handle data-driven OS services and system presenters (`Haptics`, `Alert/ActionSheet`, fixed-data `DatePicker`, `MediaPreview`, simple `Toast`, and related helpers). One copy per app; visual works declare capability requirements and never bundle private copies.
- **Native views (React Native)**: A work may add its own prefixed Swift and Kotlin native views (`native/{ios,android}/` inside the work's folder) when built-in React Native components cannot reach the look or speed. On the web, the same component uses web technology.
- **Arbitrary-children containers** (`<Sheet><Form /></Sheet>`) stay owned by each platform's rendering tree.

See [NATIVE_ARCHITECTURE.md](./NATIVE_ARCHITECTURE.md) for current native services and macOS Tahoe verification records.

---

## 6. Registry, CLI, and MCP

Target model (not built yet):

- One manifest per work. A style's manifest lists its components, each with its `ai` metadata and platforms.
- Component names carry no style prefix (`solid-button` becomes `button` inside Sculpted Solid).
- `monok add` installs npm packages through the app's package manager (file copying remains only where a native build needs it).
- Generated machine-readable prop descriptions and examples accompany each component (also usable by a planned future low-code builder, which is not part of this migration).

Today, `registry/manifests/`, `@monok-ui/registry-schema`, `@monok-ui/cli`, and `@monok-ui/mcp` still follow the earlier model documented in [CONFORMANCE_AND_DX.md](./CONFORMANCE_AND_DX.md).

---

## 7. Current State and Order of Migration

Four feature components have moved to `components/`. The rest of the repository still uses the earlier layout:

- Feature components: `components/{glow-tile,player-card,track-list,waveform}/` (each built by `monok-build` from `@monok-ui/build` with schema v2 `manifest.json`)
- Legacy components: `packages/react/`, `packages/vue/`, `packages/angular/`, `packages/react-native/`
- `packages/mp/`, `packages/wc/`, and `native/bridges/uni-native/` have been removed.
- Styles and Design Packs: `design-packs/{sculpted-solid,liquid-glass,editorial,nocturne}/` and `packages/styles/` (which copies built Sculpted Solid files)
- Existing tooling: `packages/{core,dom,adapters,build,tokens,registry-schema,cli,mcp,conformance}/` and `native/{ios,android,bridges/rn-native}/`
- Not created yet: `styles/`.

The migration follows section 11 of the [accepted note](../.agents/notes/implemented/architecture/2027-01-02-independent-styles-and-feature-components.md):

1. Update `AGENTS.md`, `docs/`, and the replaced notes.
2. Prepare the tools: `OverlayManager` on `document`, `adapters`, build package, and gates for prefixes, cross-work imports, and icons.
3. Move **GlowTile** to all four platforms to prove the package layout.
4. Move **Liquid Glass** on React, then the other platforms.
5. Move **Sculpted Solid** the same way.
6. Move **PlayerCard**, **Waveform**, and **TrackList**, and sort the `waveN` files.
7. Remove the old packages and manifests, and update CLI, MCP, skills, and the documentation site. (`packages/mp`, `packages/wc`, and `native/bridges/uni-native` were removed first on 2027-01-02.)

Old packages keep working until step 7. They get fixes only and follow the existing `data-scope`/`data-part` and `--mk-<design>-*` conventions.
