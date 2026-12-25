# Monok UI

> 100% MIT-licensed, AI-native, open-source cross-platform component marketplace and runtime ecosystem for **Web (React, Vue, and compatible frameworks)**, **uni-app (Mini-Programs, H5, App)**, and **React Native (JS, Reanimated, Native iOS/Android)**.

- **Multi-design-language by design**: Separate Behavior Contracts from Design Packs (`--mk-<design>-*` tokens + Material Primitives), starting with the zero-blur **`Sculpted Solid`** official pack (`crisp` / `matte` / `warm`).
- **Lightweight Git-driven marketplace**: Static/edge community site; component requests route to GitHub Issues/Discussions, submissions go through PRs + automated CI verification + declarative `monok.manifest.json`.
- **AI-native distribution**: Ships `@monok-ui/mcp`, `llms.txt`, and official Agent Skills (`monok-use`, `monok-author`) so AI agents can reliably discover, install, and author verified components.
- **Explicit scope**: Broad coverage across foundational UI, consumer mobile, AI/Agent UI, productivity SaaS, and motion; charts/data-viz engines and rich-text editors stay out of scope (composable with third-party libraries).

## Workspace Layout

```text
packages/
├── core/              # Zero-DOM behavior kernel + Button, AsyncAction, Switch, Dialog (Presence), Tabs
├── dom/               # Shared per-document OverlayManager (FocusTrap/scroll-lock/inert) + ARIA connectors
├── tokens/            # 3-tier open Token Compiler (Web CSS, MP WXSS, RN TS, Native JSON) + WCAG 2.1 checker
├── styles/            # Official default Sculpted Solid CSS/WXSS & compact RN style re-exports
├── react/             # React 18/19 adapter ('use client', StrictMode-safe, zero-lag controlled derivation)
├── vue/               # Vue 3.5+ adapter (deterministic useId, safe action vs @press, v-model)
├── angular/           # Angular 17–19 Signals adapter + real CVA + APF ng-package.json
├── react-native/      # RN adapter (stable primitives, 120Hz PanResponder/Animated Sheet, PortalHost, Haptics)
├── registry-schema/   # Strict TypeScript schemas & validators for monok.manifest.json, monok.lock, VerificationRecord
├── cli/               # Declarative monok CLI (validate, inspect, add --dry-run/--yes, status, diff)
├── mcp/               # Read-only stdio JSON-RPC 2.0 MCP server + llms.txt generator
└── conformance/       # Automated cross-framework & P0/P1 regression Vitest suite

design-packs/
├── sculpted-solid/    # Official flagship zero-blur Sculpted Solid Design Pack (crisp/matte/warm, WCAG AA >= 4.5:1)
└── editorial/         # Second sparse prototype Design Pack proving same-page --mk-<design>-* isolation

registry/              # Sparse 5-component marketplace fixture index, manifests, SHA-256 sources & llms.txt
skills/                # Official distributable Agent Skills (monok-use, monok-author)
scripts/               # Mechanical verification gates (agent-notes, md-links, package-boundaries, token-contrast)
```

## Commands

```bash
pnpm install
pnpm run build         # Compile tokens -> design packs -> styles -> all workspace packages
pnpm run typecheck     # Strict TypeScript check across all workspace packages
pnpm test              # Run cross-framework conformance + registry-schema / CLI / MCP test suites
pnpm run verify        # Run all 4 mechanical verification gates (notes, links, boundaries, WCAG contrast)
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
