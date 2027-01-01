# AGENTS.md

Monok UI is a 100% MIT-licensed, open-source component marketplace and runtime ecosystem targeting **React**, **Vue**, **Angular**, and **React Native**, backed by **AI Skills & MCP** discovery and authoring. **uni-app** and **Web Components** are put off; **HarmonyOS** is not a target.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), the accepted architecture note [independent styles and feature components](.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md), and other active proposals in [.agents/notes/proposed/](.agents/notes/README.md) before changing `packages/` or defining new protocols. Read [docs/defensive-patterns/README.md](docs/defensive-patterns/README.md) before modifying state machines, controlled props, overlays, native bridges, or (while `packages/mp` exists) mini-program styles.

## Architectural invariants

- **Inward dependency flow only**: `Market → works → optional tools`. A *work* is either a **style** (a set of components designed together) or a **feature component** (one component for one situation). Works never import each other, have no common base component, and run without a Monok provider. Core packages must never know which works or styles exist; do not add closed global unions for component names or design language IDs in `@monok-ui/core` or `@monok-ui/tokens`.
- **Zero-DOM core**: `@monok-ui/core` compiles with `lib: ["ES2022"]` only. Never reference `window`, `document`, `HTMLElement`, framework APIs, or visual `variant`/`size`/animation-duration fields inside shared behavior contracts.
- **No full-component Style IR**: Do not build or expand a universal JSON/TS component-style compiler across platforms ([rejected note](.agents/notes/rejected/architecture/2026-12-26-full-component-style-ir.md)). Compile tokens from a single source; author CSS for Web (with PostCSS MP transforms only while `packages/mp` exists) and idiomatic styles for RN.
- **Native sharing boundary**: Share Swift/Kotlin (`MonokNativeCore`) for data-driven OS services and system presenters (`Haptics`, `Alert/ActionSheet`, fixed-data `DatePicker`, `MediaPreview`, simple `Toast`). Arbitrary-children containers (`<Sheet><Form /></Sheet>`) remain owned by each platform's rendering tree. Works may add their own native views in Swift and Kotlin for React Native when built-in React Native components cannot reach the look or speed ([native boundaries proposal](.agents/notes/proposed/architecture/2026-12-26-shared-native-services-and-platform-boundaries.md), updated by the accepted note).
- **Single native service ownership**: Visual works must never bundle private copies of `MonokNativeCore`; declare capability requirements and resolve against app-level native service packages.
- **Graded fallback only**: Visual, motion, and performance capabilities may degrade automatically when unsupported; never silently degrade functionality (multi-select to single-select) or controlled dismissal semantics.
- **Prefix isolation & shared `OverlayManager`**: Every work prefixes its CSS classes, variables, and keyframes (`mk-<prefix>-*`, `--mk-<prefix>-*`), Angular tags (`<mk-<prefix>-*>`), and Swift/Kotlin classes and native view names (`Monok<Prefix>*`). Do not rely on `[data-mk-design] [data-scope][data-part]` for new works. Share a single `OverlayManager` across all works for Escape, focus trapping, and scroll locking (stored on `document` under `Symbol.for('monok-ui.overlay-manager')` so separate versions of `@monok-ui/dom` share one instance).
- **Per-component subpath modularity**: Expose per-component subpath exports (`@monok-ui/<work>/<platform>/<component>` alongside `@monok-ui/<work>/<platform>`), with frameworks as optional peer dependencies. Keep `sideEffects` explicit for `**/*.css` (and `**/*.wxss` and WC registration entrypoints while `packages/mp` and `packages/wc` exist) so bundlers never strip styles or registrations. Never globally convert `px` to `rpx` (while `packages/mp` exists).
- **Unified Market & npm-only distribution**: Monok UI has one unified **Market** with two kinds of work (styles and feature components). Distribute UI components as npm packages only (`distribution: "package"`); never shadcn-ify UI components by copying `.tsx`/`.css` source files into consumer apps (file copying stays only where a native build needs it).
- **Registry supply-chain safety**: Registry manifests are strictly declarative and 100% MIT-licensed. Never execute arbitrary third-party install scripts during `monok add`; show full dependency, native-rebuild, and license impact before installing, and track installed entries in `monok.lock`.
- **Product scope boundary**: Charts / data visualization engines, rich-text (WYSIWYG) editors, **whole pages, and templates** are explicitly **out of scope**. A feature component is at most one section of a page; keep Monok containers cleanly composable with third-party chart/editor libraries. All other UI categories—foundational primitives, consumer mobile, AI/Agent UI, productivity SaaS, and creative motion—are in scope.
- **AI-native metadata first**: Every work ships one manifest; a style's manifest lists its components, each with structured `ai` metadata (`summary`, `useWhen`, `avoidWhen`, `composition`) and supported platforms, so `@monok-ui/mcp`, `llms.txt`, and official `monok-*` Agent Skills can reliably discover, select, and author works.
- **Lightweight Git-driven marketplace**: The independent marketplace website stays static/edge-deployed with zero custom database ops; user component requests route directly to GitHub Issues/Discussions, and submissions flow through GitHub PRs + automated CI verification.
- **Platform order**: Target **React**, **Vue**, **Angular**, and **React Native** (minimum RN version rises from `0.73` to `0.79` for package `exports`; `packages/react-native` still declares `>=0.73.0` today). Start a work on one platform—React, or React Native when it depends on native code. Port it to the other platforms only after the project owner approves how it looks there.
- **Width, not device kind**: Adapt layout to width (window width for overlays, container width for parts inside a page), never to the kind of device. Touch or mouse only changes hit area sizes and hover effects.
- **Lucide icons only**: Take icons from Lucide (`lucide-react`, `@lucide/vue`, `@lucide/angular`, `lucide-react-native`). Do not draw icons by hand as SVG paths, view shapes, or characters such as `▾` and `×`. SVG stays allowed for non-icon graphics (such as waveforms or glass refraction).
- **English built-in text only**: Ship English built-in text only, kept in one place per work and replaceable through props. Keep right-to-left layout supported.

## Migration (in progress)

Four feature components have moved to `components/{glow-tile,player-card,track-list,waveform}/` (each built by `monok-build` from `@monok-ui/build` with schema v2 `manifest.json`). The remaining components still live in `packages/{react,vue,angular,react-native,mp,wc}`, `packages/styles`, and `design-packs/`. `styles/` does not exist yet. Shared tools (`@monok-ui/adapters`, `@monok-ui/build`, document-stored `OverlayManager`, and `verify-works`) are in place.

- Until step 7 of the [accepted note](.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md), those existing packages keep working, get fixes only, and follow the existing `data-scope`/`data-part` and `--mk-<design>-*` conventions.
- `packages/mp`, `packages/wc`, and `native/bridges/uni-native` get no new work. Rules that only concern mini-programs or Web Components remain while those packages exist.

## Code & runtime rules

- **Strict TypeScript**: Compile under `strict: true` with `noUncheckedIndexedAccess: true`. Avoid new `as unknown` casts unless justified locally.
- **Pure reducer ordering**: Compute next state → commit state → notify subscribers → run external callbacks/async effects. Use `replaceProps` vs `patchProps` explicitly so removed props never stick.
- **Controlled props & async safety**: Derive effective controlled values during render (never lag one frame behind in `useEffect`). Guard async actions and timers with operation sequence IDs and named cancellable timers.
- **Interruptible Presence**: Model `open`, `present`, `phase` (`closed | entering | open | exiting`), and `transitionId` so `entering ↔ exiting` reversals never unmount freshly reopened overlays.
- **SSR & Hydration safety**: Zero top-level `window`/`document` reads, deterministic IDs only (never `Math.random()`), `'use client'` on React client entrypoints, and (while `packages/wc` exists) never mutate framework-owned child DOM nodes inside Light DOM Web Components.
- **Contrast & visual polish**: Every work meets >= 4.5:1 WCAG AA contrast for interactive label surfaces (`actionBackground` separate from decorative `accent`; measure rendered pixels when light or gradients sit behind text). There is no default style; Sculpted Solid's zero-blur solid tonal layering, inset hairlines, sheen, and top rim highlights belong to Sculpted Solid's own spec.

## Commands

```sh
pnpm install           # Install workspace dependencies
pnpm run build         # Compile tokens, design packs, styles, and build all packages
pnpm run typecheck     # Strict TypeScript check across all workspace packages
pnpm test              # Run cross-framework conformance + registry/CLI/MCP tests
pnpm run verify        # Run mechanical gates (notes, links, boundaries, contrast, exports, hashes, adapter invariants)
```

## Decision memory & documentation

- **One home per fact**: Keep `AGENTS.md` to concise standing orders; place current shipped architecture in `docs/`, gotchas in [docs/defensive-patterns/README.md](docs/defensive-patterns/README.md), and decision rationale in [.agents/notes/](.agents/notes/README.md).
- **Record durable decisions as Agent Notes**: Every architectural proposal, accepted design shift, or rejected path lives in `.agents/notes/{proposed,implemented,rejected,archived}/{class}/yyyy-mm-dd-topic.md` with a mandatory `## Alternatives considered` section.
- **Keep `implemented/` notes factual**: When moving a note from `proposed/` to `implemented/`, rewrite `## Proposal` into present-tense `## Decision` and fold `## Acceptance criteria`/`## Risks` into `## Consequences`.
- **Platform verification**: Native iOS Swift/Fabric and Expo Dev Client checks run on the local macOS Tahoe environment (`Xcode` + iOS Simulator + Android SDK); mark unverified targets explicitly in manifest maturity (`experimental | preview | stable`).
