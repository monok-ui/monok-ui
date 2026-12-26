# AGENTS.md

Monok UI is a 100% MIT-licensed, open-source, cross-platform component marketplace and runtime ecosystem spanning **Web (React, Vue, and compatible Web frameworks)**, **uni-app (Mini-Programs, H5, App)**, and **React Native (JS, Reanimated, and Native iOS/Android)**, backed by first-class **AI Skills & MCP** discovery/authoring.

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and active proposals in [.agents/notes/proposed/](.agents/notes/README.md) before changing `packages/` or defining new protocols. Read [docs/defensive-patterns/README.md](docs/defensive-patterns/README.md) before modifying state machines, controlled props, overlays, native bridges, or mini-program styles.

## Architectural invariants

- **Inward dependency flow only**: `Marketplace → Registry → Component Implementations → Design Packs + Behavior Contracts → Core Runtime`. Core packages must never know which marketplace components or design languages exist; do not add closed global unions for component names or design language IDs in `@monok-ui/core` or `@monok-ui/tokens`.
- **Zero-DOM core**: `@monok-ui/core` compiles with `lib: ["ES2022"]` only. Never reference `window`, `document`, `HTMLElement`, framework APIs, or visual `variant`/`size`/animation-duration fields inside shared behavior contracts.
- **No full-component Style IR**: Do not build or expand a universal JSON/TS component-style compiler across Web, Mini-Programs, and RN ([rejected note](.agents/notes/rejected/architecture/2026-12-26-full-component-style-ir.md)). Compile tokens from a single source; author BEM CSS (with PostCSS MP transforms) for Web/MP and idiomatic styles for RN.
- **Native sharing boundary**: Share Swift/Kotlin (`MonokNativeCore`) for data-driven OS services and system presenters (`Haptics`, `Alert/ActionSheet`, fixed-data `DatePicker`, `MediaPreview`, simple `Toast`). Arbitrary-children containers (`<Sheet><Form /></Sheet>`) remain owned by each platform's rendering tree ([proposal](.agents/notes/proposed/architecture/2026-12-26-shared-native-services-and-platform-boundaries.md)).
- **Single native service ownership**: Visual marketplace components must never bundle private copies of shared Swift/Kotlin native modules; declare capability requirements and resolve against app-level native service packages.
- **Graded fallback only**: Visual, motion, and performance capabilities may degrade automatically when unsupported; never silently degrade functionality (multi-select to single-select) or controlled dismissal semantics.
- **Design language isolation**: Scope design-pack CSS variables (`--mk-<design>-*`) and material primitives inside each Design Pack so multiple design languages coexist on the same page. Share a single global `OverlayManager` for Escape, focus trapping, and scroll locking across all design packs.
- **Per-component subpath modularity**: Expose per-component subpath exports from day one. Keep `sideEffects` explicit for `**/*.css`, `**/*.wxss`, and WC registration entrypoints so bundlers never strip styles or registrations. Never globally convert `px` to `rpx`.
- **Registry supply-chain safety**: Registry manifests are strictly declarative and 100% MIT-licensed. Never execute arbitrary third-party install scripts during `monok add`; show full file, dependency, native-rebuild, and license impact before writing, and track hashes in `monok.lock`.
- **Product scope boundary**: Charts / data visualization engines and rich-text (WYSIWYG) editors are explicitly **out of scope** (keep Monok containers cleanly composable with third-party chart/editor libraries). All other UI categories—foundational primitives, consumer mobile, AI/Agent UI, productivity SaaS, and creative motion—are in scope.
- **AI-native metadata first**: Every marketplace manifest (`monok.manifest.json`) must include structured `ai` metadata (`summary`, `useWhen`, `avoidWhen`, `composition`) so `@monok-ui/mcp`, `llms.txt`, and official `monok-*` Agent Skills can reliably discover, select, and author components.
- **Lightweight Git-driven marketplace**: The independent marketplace website stays static/edge-deployed with zero custom database ops; user component requests route directly to GitHub Issues/Discussions, and submissions flow through GitHub PRs + automated CI verification.

## Code & runtime rules

- **Strict TypeScript**: Compile under `strict: true` with `noUncheckedIndexedAccess: true`. Avoid new `as unknown` casts unless justified locally.
- **Pure reducer ordering**: Compute next state → commit state → notify subscribers → run external callbacks/async effects. Use `replaceProps` vs `patchProps` explicitly so removed props never stick.
- **Controlled props & async safety**: Derive effective controlled values during render (never lag one frame behind in `useEffect`). Guard async actions and timers with operation sequence IDs and named cancellable timers.
- **Interruptible Presence**: Model `open`, `present`, `phase` (`closed | entering | open | exiting`), and `transitionId` so `entering ↔ exiting` reversals never unmount freshly reopened overlays.
- **SSR & Hydration safety**: Zero top-level `window`/`document` reads, deterministic IDs only (never `Math.random()`), `'use client'` on React client entrypoints, and never mutate framework-owned child DOM nodes inside Light DOM Web Components.
- **Contrast & visual polish**: Default official Design Pack (`Sculpted Solid`) uses zero-blur solid tonal layering, inset hairlines (avoid nested box-in-box clutter), subtle vertical sheen + top rim highlights, and >= 4.5:1 WCAG AA contrast for interactive label surfaces (`actionBackground` separate from decorative `accent`).

## Working rules

- Prefer existing code, platform APIs, or a mature library over writing your own. Check online that the library is maintained, MIT-compatible, and supports our platforms ([details](.agents/notes/implemented/process/2026-12-27-prefer-mature-libraries.md)). Design Packs are ours to build.
- React Native may use native libraries, but its UI must match the other platforms.
- Ask before changing a public API or adding tests other than component acceptance tests.
- A component is ready on a platform only when its acceptance suite passes there. Say which checks were not run.
- Run only the checks your change affects. CI runs the rest, except the iOS and Android app checks, which are run by hand.
- A different agent or a fresh session reviews code before merge.

## Commands

```sh
pnpm install           # Install workspace dependencies
pnpm run build         # Compile tokens, design packs, styles, and build all packages
pnpm run typecheck     # Strict TypeScript check across all workspace packages
pnpm test              # Run cross-framework conformance + registry/CLI/MCP tests
pnpm run test:browser  # Run the component acceptance suite in a real browser
pnpm run verify        # Run mechanical gates (agent-notes, md-links, package-boundaries, token-contrast)
```

## Decision memory & documentation

- **One home per fact**: Keep `AGENTS.md` to concise standing orders; place current shipped architecture in `docs/`, gotchas in [docs/defensive-patterns/README.md](docs/defensive-patterns/README.md), and decision rationale in [.agents/notes/](.agents/notes/README.md).
- **Record durable decisions as Agent Notes**: Every architectural proposal, accepted design shift, or rejected path lives in `.agents/notes/{proposed,implemented,rejected,archived}/{class}/yyyy-mm-dd-topic.md` with a mandatory `## Alternatives considered` section.
- **Keep `implemented/` notes factual**: When moving a note from `proposed/` to `implemented/`, rewrite `## Proposal` into present-tense `## Decision` and fold `## Acceptance criteria`/`## Risks` into `## Consequences`.
- **Platform verification**: Native iOS Swift/Fabric and Expo Dev Client checks run on the local macOS Tahoe environment (`Xcode` + iOS Simulator + Android SDK); mark unverified targets explicitly in manifest maturity (`experimental | preview | stable`).
