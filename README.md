# Monok UI

> 100% MIT-licensed, AI-native, open-source cross-platform component marketplace and runtime ecosystem for **Web (React, Vue, Angular, Web Components)**, **uni-app (Mini-Programs, H5, App)**, and **React Native (JS, Animated/Reanimated, Native iOS/Android)**.

- **Multi-design-language by design**: Separate zero-DOM Behavior Contracts from Design Packs (`--mk-<design>-*` tokens + full Renderer freedom) with 3 packs coexisting on one page: **`Sculpted Solid`** (official flagship zero-blur default: `crisp` / `matte` / `warm`), **`Editorial`** (two-layer roll-up), and **`Liquid Glass`** (optical lens + solid graded fallbacks).
- **Lightweight Git-driven marketplace**: Static/edge community site ([`website/`](./website/)) with zero backend DB; component requests route directly to GitHub Issues ([`.github/ISSUE_TEMPLATE/`](./.github/ISSUE_TEMPLATE/)), submissions validate against [`@monok-ui/registry-schema`](./packages/registry-schema/).
- **AI-native distribution**: Ships [`@monok-ui/mcp`](./packages/mcp/), generated [`registry/llms.txt`](./registry/llms.txt), and official Agent Skills ([`skills/monok-use`](./skills/monok-use/SKILL.md), [`skills/monok-author`](./skills/monok-author/SKILL.md)).
- **Explicit scope**: Foundational primitives, forms, overlays, AI/Agent UI, consumer mobile, and productivity SaaS are in scope. Charts/data-viz engines and rich-text editors stay out of scope (composable with third-party libraries).

## Workspace Layout (19 Packages)

```text
packages/
├── core/              # Zero-DOM behavior kernel + 41 machines/contracts (incl. TreeView, Carousel, Cascader, Tour, Transfer, Mentions, DateRange, VirtualList, Splitter, Signature, FloatingBubble, Color) + interruptible Presence
├── dom/               # Shared per-document OverlayManager (FocusTrap/scroll-lock/inert) + IME guards + ARIA connectors
├── tokens/            # Open 3-tier Token Compiler (Web CSS, MP WXSS, RN TS, Native JSON) + WCAG 2.1 checker
├── styles/            # Official default Sculpted Solid CSS/WXSS & compact RN style re-exports
├── react/             # React 18/19 adapter ('use client', StrictMode-safe, roving DOM focus, Waves 1–8 suite)
├── vue/               # Vue 3.5+ adapter (useId, safe action vs @press, v-model Waves 1–9 parity suite, 57 registry targets)
├── angular/           # Angular 17–19 Signals adapter + real CVA (22 standalone components, 21 registry targets)
├── react-native/      # RN adapter (27 registry targets incl. 120Hz Sheet, ActionSheet JS/Native bridge, Carousel, Timeline, AvatarGroup)
├── mp/                # uni-app & Mini-Program connector (OverlayHost, IndexBar, CountDown, SwipeCell, Carousel, Picker, form validation, 20 easycom SFCs)
├── wc/                # Tier-2 non-destructive Light DOM Web Components (18 elements + /register; Svelte 5/Solid/Astro/Vanilla interop)
├── registry-schema/   # Strict TypeScript schemas & validators (monok.manifest.json, monok.lock, VerificationRecord)
├── cli/               # Declarative monok CLI (init, list, search --json, doctor, validate, inspect, add, status, diff)
├── mcp/               # Read-only stdio JSON-RPC 2.0 MCP server (5 tools incl. compare_design_packs) + llms.txt generator
└── conformance/       # Automated cross-framework, IME, roving-focus & Wave 1–13 Vitest suite (85 tests; 140 repo-wide)

design-packs/
├── sculpted-solid/    # Official zero-blur flagship Design Pack (crisp/matte/warm, 21 component CSS modules + WXSS + compact RN)
├── editorial/         # Second Design Pack (zero-blur, 8 component stylesheets under --mk-editorial-*)
└── liquid-glass/      # Optional 3rd Design Pack (9 optical stylesheets + @supports / reduced-transparency fallbacks)

native/
├── ios/               # Pure Swift MonokNativeCore (8 modules; Tahoe Swift 6.3.3 8/8 + Simulator + UIKit wheel DatePicker verified)
├── android/           # Pure Kotlin monok.core (8 modules; Tahoe kotlinc android-36 -Werror + JDK 17 JVM 14/14 verified)
└── bridges/
    ├── rn-native/     # @monok-ui/rn-native Expo Modules bridge (NSNumber anchor fix + Alert/Toast/DatePicker/Media guards)
    └── uni-native/    # uni_modules/monok-native-services UTS plugin (iOS/Android/MP-Weixin/Web)

registry/              # 86 MIT manifests (196 target impls, 188 verified package exports), SHA-256 verifications, index.json & llms.txt
website/               # Independent lightweight static marketplace website prototype (zero backend DB, 139 smoke checks)
skills/                # Official distributable Agent Skills (monok-use, monok-author)
scripts/               # 5 mechanical verification gates (agent-notes, md-links, package-boundaries, token-contrast, registry-exports)
```

## Commands

```bash
pnpm install
pnpm run build         # Build tokens -> 3 design packs -> styles -> all workspace packages + rn-native
pnpm run typecheck     # Strict TypeScript check across all workspace packages
pnpm test              # Run all Vitest suites (conformance + registry-schema + cli + mcp + wc + mp + rn-native)
pnpm run verify        # Run all 5 mechanical verification gates (notes, links, boundaries, WCAG AA contrast, registry exports)
```

## Standing Orders, Architecture & Decision Memory

- [`AGENTS.md`](./AGENTS.md) — Concise standing orders, architectural invariants, runtime rules, and scope boundaries
- [`.agents/notes/README.md`](./.agents/notes/README.md) — Lifecycle-encoded engineering decision memory (`proposed/`, `implemented/`, `rejected/`, `archived/`)
- [`docs/defensive-patterns/README.md`](./docs/defensive-patterns/README.md) — Hard-won runtime, SSR, mini-program, RN, and registry gotchas
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — 6-layer open component marketplace architecture, two-tier framework matrix, and AI-native layer
- [`docs/ADR-001-STYLING.md`](./docs/ADR-001-STYLING.md) — Styling ADR: single-source Token Compiler + BEM CSS (PostCSS MP transform) + idiomatic RN styles
- [`docs/NATIVE_ARCHITECTURE.md`](./docs/NATIVE_ARCHITECTURE.md) — Data-driven shared Swift/Kotlin `MonokNativeCore` vs platform-owned arbitrary-children containers + Tahoe Xcode workflow
- [`docs/COMPONENT_CATALOG.md`](./docs/COMPONENT_CATALOG.md) — Sparse Validation Prototype + open marketplace vertical categories (excluding charts & rich text)
- [`docs/CONFORMANCE_AND_DX.md`](./docs/CONFORMANCE_AND_DX.md) — Registry manifest/lockfile, independent Verification Records, `@monok-ui/mcp` & Skills, conformance tests, and packaging

## Live Demos & Visual Explorations

- [`examples/marketplace-catalog.html`](./examples/marketplace-catalog.html) — Interactive 3-Design-Pack coexistence showcase (`Sculpted Solid` + `Editorial` + `Liquid Glass`)
- [`examples/compiled-css-demo.html`](./examples/compiled-css-demo.html) — Minimal live preview powered directly by compiled `packages/styles/dist/monok.css`
- [`design-explorations/index.html`](./design-explorations/index.html) — Official `Sculpted Solid` visual explorations (`Crisp · Family`, `Matte · Flighty`, `Warm · Airbnb`)
