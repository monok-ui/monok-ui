# AGENTS.md

Monok UI is a 100% MIT-licensed, open-source component marketplace and runtime ecosystem targeting **React**, **Vue**, **Angular**, and **React Native**, backed by **AI Skills & MCP** discovery and authoring. **uni-app** and **Web Components** are put off; **HarmonyOS** is not a target.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and the [architecture notes in force](.agents/notes/implemented/architecture/) before changing `packages/` or defining new protocols. Read [docs/DEFENSIVE_PATTERNS.md](docs/DEFENSIVE_PATTERNS.md) before modifying state machines, controlled props, overlays, or native bridges.

**Every change follows [monok-change](.agents/skills/monok-change/SKILL.md)**: what to read first, which records change along with the code, which checks to run, and how to write the commit message.

## Hard rule: do not waste tokens

1. Show the look to the project owner first. Details and tests come after it is approved.
2. Run only the checks that cover the change, and never repeat one that passed. Run everything at most once, before the push.
3. Of pages of one kind, look at 3 to 5. What a test covers is not tried again by hand.
4. A problem that no user meets and that does not stop a release goes into `docs/KNOWN_ISSUES.md`. Do not investigate it unasked.
5. Search before you read, read only the part you need, and print only results and errors.
6. For repetitive work, make one sample and hand the rest to the cheaper model the project owner named.
7. Ask before going beyond this.

Always keep: build and type check before a push, and a look at a file before it is overwritten or deleted.

## Architectural invariants

- **Inward dependency flow only**: `Market → works → optional tools`. A *work* is either a **style** (a set of components designed together) or a **feature component** (one component for one situation). Works never import each other, have no common base component, and run without a Monok provider. Core packages must never know which works or styles exist; do not add closed global unions for component names or design language IDs in `@monok-ui/core` or `@monok-ui/tokens`.
- **Zero-DOM core**: `@monok-ui/core` compiles with `lib: ["ES2022"]` only. Never reference `window`, `document`, `HTMLElement`, framework APIs, or visual `variant`/`size`/animation-duration fields inside shared behavior contracts.
- **No full-component Style IR**: Do not build or expand a universal JSON/TS component-style compiler across platforms ([rejected note](.agents/notes/rejected/architecture/2026-12-26-full-component-style-ir.md)). Compile tokens from a single source; author CSS for Web and idiomatic styles for RN.
- **Native sharing boundary**: Share Swift/Kotlin (`MonokNativeCore`) for data-driven OS services and system presenters (`Haptics`, `Alert/ActionSheet`, fixed-data `DatePicker`, `MediaPreview`, simple `Toast`). Arbitrary-children containers (`<Sheet><Form /></Sheet>`) remain owned by each platform's rendering tree. Works may add their own native views in Swift and Kotlin for React Native when built-in React Native components cannot reach the look or speed ([docs/NATIVE_ARCHITECTURE.md](docs/NATIVE_ARCHITECTURE.md)).
- **Single native service ownership**: Visual works must never bundle private copies of `MonokNativeCore`; declare capability requirements and resolve against app-level native service packages.
- **Graded fallback only**: Visual, motion, and performance capabilities may degrade automatically when unsupported; never silently degrade functionality (multi-select to single-select) or controlled dismissal semantics.
- **Prefix isolation & shared `OverlayManager`**: Every work prefixes its CSS classes, variables, and keyframes (`mk-<prefix>-*`, `--mk-<prefix>-*`), Angular tags (`<mk-<prefix>-*>`), and Swift/Kotlin classes and native view names (`Monok<Prefix>*`). Do not rely on `[data-mk-design] [data-scope][data-part]` for new works. Share a single `OverlayManager` across all works for Escape, focus trapping, and scroll locking (stored on `document` under `Symbol.for('monok-ui.overlay-manager')` so separate versions of `@monok-ui/dom` share one instance).
- **Per-component subpath modularity**: Expose per-component subpath exports (`@monok-ui/<work>/<platform>/<component>` alongside `@monok-ui/<work>/<platform>`), with frameworks as optional peer dependencies. Keep `sideEffects` explicit for `**/*.css` so bundlers never strip styles.
- **Unified Market & npm-only distribution**: Monok UI has one unified **Market** with two kinds of work (styles and feature components). Distribute UI components as npm packages only (`distribution: "package"`); never shadcn-ify UI components by copying `.tsx`/`.css` source files into consumer apps (file copying stays only where a native build needs it).
- **Registry supply-chain safety**: Registry manifests are strictly declarative and 100% MIT-licensed. Never execute arbitrary third-party install scripts during `monok add`; show full dependency, native-rebuild, and license impact before installing, and track installed entries in `monok.lock`.
- **Product scope boundary**: Charts / data visualization engines, rich-text (WYSIWYG) editors, **whole pages, and templates** are explicitly **out of scope**. A feature component is at most one section of a page; keep Monok containers cleanly composable with third-party chart/editor libraries. All other UI categories—foundational primitives, consumer mobile, AI/Agent UI, productivity SaaS, and creative motion—are in scope.
- **AI-native metadata first**: Every work ships one manifest; a style's manifest lists its components, each with structured `ai` metadata (`summary`, `useWhen`, `avoidWhen`, `composition`) and supported platforms, so `@monok-ui/mcp`, `llms.txt`, and official `monok-*` Agent Skills can reliably discover, select, and author works.
- **Lightweight Git-driven marketplace**: The independent marketplace website stays static/edge-deployed with zero custom database ops; user component requests route directly to GitHub Issues/Discussions, and submissions flow through GitHub PRs + automated CI verification.
- **Platform order**: Target **React**, **Vue**, **Angular**, and **React Native** (minimum RN version `0.79` for package `exports`). Start a work on one platform—React, or React Native when it depends on native code. Port it to the other platforms only after the project owner approves how it looks there.
- **Width, not device kind**: Adapt layout to width (window width for overlays, container width for parts inside a page), never to the kind of device. Touch or mouse only changes hit area sizes and hover effects.
- **Lucide icons only**: Take icons from Lucide (`lucide-react`, `@lucide/vue`, `@lucide/angular`, `lucide-react-native`). Do not draw icons by hand as SVG paths, view shapes, or characters such as `▾` and `×`. SVG stays allowed for non-icon graphics (such as waveforms or glass refraction).
- **English built-in text only**: Ship English built-in text only, kept in one place per work and replaceable through props. Keep right-to-left layout supported.

## Current checks

- **Checks until the redesign**: run at most `pnpm run build`, `pnpm run typecheck`, `pnpm test`, and `pnpm run verify`, once per change, and fewer when the change is smaller. Skip browser suites, the install trial, picture comparisons, and the documentation site unless the project owner asks for them. Add new problems to [docs/KNOWN_ISSUES.md](docs/KNOWN_ISSUES.md) instead of chasing them.

## Code & runtime rules

- **Strict TypeScript**: Compile under `strict: true` with `noUncheckedIndexedAccess: true`. Avoid new `as unknown` casts unless justified locally.
- **Pure reducer ordering**: Compute next state → commit state → notify subscribers → run external callbacks/async effects. Use `replaceProps` vs `patchProps` explicitly so removed props never stick.
- **Controlled props & async safety**: Derive effective controlled values during render (never lag one frame behind in `useEffect`). Guard async actions and timers with operation sequence IDs and named cancellable timers.
- **Interruptible Presence**: Model `open`, `present`, `phase` (`closed | entering | open | exiting`), and `transitionId` so `entering ↔ exiting` reversals never unmount freshly reopened overlays.
- **SSR & Hydration safety**: Zero top-level `window`/`document` reads, deterministic IDs only (never `Math.random()`), and `'use client'` on React client entrypoints.
- **Original colors**: A style ported from another library keeps the colors of that library, text included. Do not darken or replace them to reach a contrast ratio. There is no default style. 
## Commands

```sh
pnpm install           # Install workspace dependencies
pnpm run build         # Compile tokens, shared packages, styles, and feature components
pnpm run typecheck     # Strict TypeScript check across all workspace packages
pnpm test              # Run cross-framework conformance + registry/CLI/MCP tests
pnpm run verify        # Run mechanical gates (notes, links, boundaries, exports, hashes, adapter invariants)
```

## Records

- **One home per fact**: [docs/AGENTS.md](docs/AGENTS.md) says which file owns what. Link to the owner instead of repeating it. Add no logs, surveys, or issue lists.
- **Records are part of the change**: code, documents, and notes change in the same commit. Documents describe the present; git holds the history.
- **Notes only for lasting reasons**: write or update an [Agent Note](.agents/notes/README.md) when a decision will matter later and nothing else explains it. Update the note that owns the topic before adding one. Small changes, including the look of a single component, need none.
- **A new note checks the old ones**: archive what it replaces completely, correct what it replaces in part. A dropped plan goes to `rejected/`, never to `archived/`. Do not follow or edit archived notes.
- **Gates for rules**: when a script can check a new rule, add it to `pnpm run verify` in the same commit.
- **Platform verification**: native iOS and Android checks run on the local macOS Tahoe environment (Xcode, iOS Simulator, Android SDK). Say in the manifest maturity (`experimental | preview | stable`) what was not verified.
