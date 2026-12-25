# Monok UI

> 100% MIT-licensed, AI-native, open-source cross-platform component marketplace and runtime ecosystem for **Web (React, Vue, and compatible frameworks)**, **uni-app (Mini-Programs, H5, App)**, and **React Native (JS, Reanimated, Native iOS/Android)**.

- **Multi-design-language by design**: Separate Behavior Contracts from Design Packs (`--mk-<design>-*` tokens + Material Primitives), starting with the zero-blur **`Sculpted Solid`** official pack (`crisp` / `matte` / `warm`).
- **Lightweight Git-driven marketplace**: Static/edge community site; component requests route to GitHub Issues/Discussions, submissions go through PRs + automated CI verification + declarative `monok.manifest.json`.
- **AI-native distribution**: Ships `@monok-ui/mcp`, `llms.txt`, and official Agent Skills (`monok-use`, `monok-author`) so AI agents can reliably discover, install, and author verified components.
- **Explicit scope**: Broad coverage across foundational UI, consumer mobile, AI/Agent UI, productivity SaaS, and motion; charts/data-viz engines and rich-text editors stay out of scope (composable with third-party libraries).

## Current Workspace (Phase 1 Prototype)

```text
packages/
├── tokens/           # Prototype tokens & presets (crisp / matte / warm × light / dark)
├── style-compiler/   # Prototype Style IR compiler (scheduled for retirement under ADR-001)
├── styles/           # Generated prototype CSS & RN styles
├── core/             # Zero-DOM finite state machine kernel + Button, Switch, Dialog machines
├── dom/              # Shared Web DOM ARIA/keyboard connector + normalizeProps
├── react/            # React 18/19 adapter
├── vue/              # Vue 3 adapter
├── angular/          # Angular 17–19 adapter (transitioning to Light DOM WC tier)
├── react-native/     # React Native adapter (PortalHost, Sheet, Haptics, MotionDriver)
└── conformance/      # Automated Vitest conformance suite
```

## Commands

```bash
pnpm install
pnpm run build       # Build all workspace packages
pnpm run typecheck   # Strict TypeScript check across all workspace packages
pnpm test            # Run cross-framework conformance tests
```

## Standing Orders, Architecture & Decision Memory

- [`AGENTS.md`](./AGENTS.md) — Concise standing orders, architectural invariants, runtime rules, and scope boundaries
- [`.agents/notes/README.md`](./.agents/notes/README.md) — Lifecycle-encoded engineering decision memory (`proposed/`, `implemented/`, `rejected/`, `archived/`)
- [`docs/defensive-patterns/README.md`](./docs/defensive-patterns/README.md) — Hard-won runtime, SSR, mini-program, RN, and registry gotchas
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — 6-layer open component marketplace architecture, two-tier framework matrix, and AI-native layer
- [`docs/ADR-001-STYLING.md`](./docs/ADR-001-STYLING.md) — Styling ADR: single-source Token Compiler + BEM CSS (PostCSS MP transform) + idiomatic RN styles
- [`docs/NATIVE_ARCHITECTURE.md`](./docs/NATIVE_ARCHITECTURE.md) — Data-driven shared Swift/Kotlin `MonokNativeCore` vs platform-owned arbitrary-children containers + Tahoe Xcode workflow
- [`docs/COMPONENT_CATALOG.md`](./docs/COMPONENT_CATALOG.md) — Phase 0 Sparse Validation Prototype + open marketplace vertical categories (excluding charts & rich text)
- [`docs/CONFORMANCE_AND_DX.md`](./docs/CONFORMANCE_AND_DX.md) — Registry manifest/lockfile, independent Verification Records, `@monok-ui/mcp` & Skills, conformance tests, and packaging

## Live Demos & Visual Explorations

- [`examples/compiled-css-demo.html`](./examples/compiled-css-demo.html) — Live browser preview powered directly by compiled `packages/styles/dist/monok.css`
- [`design-explorations/index.html`](./design-explorations/index.html) — Official `Sculpted Solid` visual explorations (`Crisp · Family`, `Matte · Flighty`, `Warm · Airbnb`)
