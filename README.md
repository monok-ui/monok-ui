# Monok UI

> 100% MIT-licensed, AI-native, open-source cross-platform component marketplace and runtime ecosystem for **Web (React, Vue, Angular, Web Components)**, **uni-app (Mini-Programs, H5, App)**, and **React Native (JS, Animated/Reanimated, Native iOS/Android)**.

- **Multi-design-language by design**: Separate zero-DOM Behavior Contracts from Design Packs (`--mk-<design>-*` tokens + full Renderer freedom) with 3 packs coexisting on one page: **`Sculpted Solid`** (official flagship zero-blur default: `crisp` / `matte` / `warm`), **`Editorial`** (two-layer roll-up), and **`Liquid Glass`** (optical lens + solid graded fallbacks).
- **Lightweight Git-driven marketplace**: Static/edge community site ([`website/`](./website/)) with zero backend DB; component requests route directly to GitHub Issues ([`.github/ISSUE_TEMPLATE/`](./.github/ISSUE_TEMPLATE/)), submissions validate against [`@monok-ui/registry-schema`](./packages/registry-schema/).
- **AI-native distribution**: Ships [`@monok-ui/mcp`](./packages/mcp/), generated [`registry/llms.txt`](./registry/llms.txt), and official Agent Skills ([`skills/monok-use`](./skills/monok-use/SKILL.md), [`skills/monok-author`](./skills/monok-author/SKILL.md)).
- **Explicit scope**: Foundational primitives, forms, overlays, AI/Agent UI, consumer mobile, and productivity SaaS are in scope. Charts/data-viz engines and rich-text editors stay out of scope (composable with third-party libraries).

## Workspace Layout (19 Packages)

```text
packages/
├── core/              # Zero-DOM behavior kernel + 130 named subpaths milestone! (131 exports incl. slug-utils, chunk-pager, csv-safe, ratio-clamp, duration-format, safe-redirect, initials-avatar, env-key-validate, semver-2, file-accept, url-query, retry-backoff, privacy-mask, step-queue, byte-format, debounce-query, text-truncate, shortcut-match, scroll-lock, stepper-nav, sticky-header, batch-select, scroll-spy, hotkey-scope, focus-scope, action-bar, copy-feedback, steps-progress, unified-timer, inline-notice, segment-group, json-tree, listbox, qr-card, marquee, color-area, confirm-queue, stepper-form, disclosure-group, inline-confirm, undo-toast, countdown-button, idle-timer, split-button, floating-panel, filter-builder, stopwatch, shortcut-recorder, angle-slider, grid-list, network-status, notification-inbox, streaming-buffer, drop-zone, progress-circle, range-slider, menubar, search-field, color-swatch, navigation-rail, time-field, callout, password-strength, pull-refresh, async-validator, relative-time, avatar, toast promise/dedupe, breadcrumbs, long-press, tag-input, i18n, meter, reorder, toolbar)
├── dom/               # Shared per-document OverlayManager + LiveAnnouncer ZWSP singleton + Hotkeys binder + ErrorSummary focus + SSR media/clipboard helpers + IME guards
├── tokens/            # Open 3-tier Token Compiler (Web CSS, MP WXSS, RN TS, Native JSON) + Design Pack diff + strict WCAG 2.1 (0.04045) checker
├── styles/            # Official default Sculpted Solid CSS/WXSS & compact RN style re-exports
├── react/             # React 18/19 adapter ('use client' 100%, IME 100%, 0 physical inline styles, Waves 1–65, 208 registry targets milestone!)
├── vue/               # Vue 3.5+ adapter (useId, IME 100%, 0 physical inline styles, Waves 1–65 parity, 156 registry targets)
├── angular/           # Angular 17–19 Signals adapter + real CVA (94 standalone components, 78 registry targets)
├── react-native/      # RN adapter (52 registry targets incl. wave37/wave42/wave48/wave50/wave55/wave65, 120Hz Sheet, 35/35 native bridge parity)
├── mp/                # uni-app & Mini-Program connector (49 zero-DOM modules, 118 easycom SFCs, 143 tests)
├── wc/                # Tier-2 non-destructive Light DOM Web Components (72 elements + /register, 179 tests; Svelte 5/Solid/Astro/Vanilla interop)
├── registry-schema/   # Strict TypeScript schemas & validators (monok.manifest.json, monok.lock, VerificationRecord)
├── cli/               # Declarative monok CLI (init, list, search ranked --json, stats --json, doctor, validate, inspect, add, status, diff)
├── mcp/               # Read-only stdio JSON-RPC 2.0 MCP server (5 tools incl. ranked search_components & compare_design_packs) + llms.txt generator
└── conformance/       # Automated cross-framework, IME, Hotkeys, Wizard, History, CSV/Redirect/SemVer2 Vitest suite (245 tests; 623 repo-wide across 86 files!)

design-packs/
├── sculpted-solid/    # Official zero-blur flagship Design Pack (crisp/matte/warm, 55 component CSS modules milestone! + WXSS, prefers-contrast, scrollbar-gutter, field-sizing, RTL logical CSS, forced-colors HCM)
├── editorial/         # Second Design Pack (zero-blur, 54 component stylesheets under --mk-editorial-*, RTL logical CSS, forced-colors HCM)
└── liquid-glass/      # Optional 3rd Design Pack (53 optical stylesheets + @supports / reduced-transparency / forced-colors fallbacks)

native/
├── ios/               # Pure Swift MonokNativeCore (35 modules milestone incl. Slug, CsvEscape, Duration, Semver; Tahoe Swift 6.3.3 36/36 warning-free + Simulator BUILD SUCCEEDED)
├── android/           # Pure Kotlin monok.core (35 modules milestone incl. Slug, CsvEscape, Duration, Semver; Tahoe kotlinc android-36 -Werror + JDK 17 JVM 206/206)
└── bridges/
    ├── rn-native/     # @monok-ui/rn-native Expo Modules bridge (35/35 module parity, 31/31 Vitest)
    └── uni-native/    # uni_modules/monok-native-services UTS plugin (35/35 module parity across iOS/Android/MP-Weixin/Web)

registry/              # 210 MIT manifests (508 target impls milestone!, 430 verified exports, 225 hashed/verified source files, 36 community templates), index.json & llms.txt
website/               # Independent lightweight static marketplace website prototype (zero backend DB, EN/中文/العربية, auto-RTL, URL query sync, Export Filtered JSON, detail modal focus trap + Arrow nav, ranked search + sort, pack compare, trust ribbon, Has Native & @community filters, Copy AI Context, ? shortcuts, 796 smoke checks!)
skills/                # Official distributable Agent Skills (monok-use, monok-author)
scripts/               # 7 mechanical verification gates (agent-notes, md-links, package-boundaries, token-contrast, registry-exports, manifest-hashes, adapter-invariants)
```

## Commands

```bash
pnpm install
pnpm run build         # Build tokens -> 3 design packs -> styles -> all workspace packages + rn-native
pnpm run typecheck     # Strict TypeScript check across all workspace packages
pnpm test              # Run all Vitest suites (conformance + registry-schema + cli + mcp + wc + mp + rn-native)
pnpm run verify        # Run all 7 mechanical verification gates (notes, links, boundaries, contrast, exports, hashes, adapter invariants)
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

- [`examples/flagship-app.html`](./examples/flagship-app.html) — Flagship zero-blur Sculpted Solid console with live `Crisp/Matte/Warm`, `Light/Dark`, and `LTR/RTL` switching
- [`examples/marketplace-catalog.html`](./examples/marketplace-catalog.html) — Interactive 3-Design-Pack coexistence showcase (`Sculpted Solid` + `Editorial` + `Liquid Glass`)
- [`examples/apps/expo-rn-starter/README.md`](./examples/apps/expo-rn-starter/README.md) & [`examples/apps/uni-app-starter/README.md`](./examples/apps/uni-app-starter/README.md) — Runnable starter blueprints
- [`docs/MIGRATION_AND_INTEGRATION.md`](./docs/MIGRATION_AND_INTEGRATION.md), [`docs/TESTING_AND_QUALITY_GATES.md`](./docs/TESTING_AND_QUALITY_GATES.md), [`docs/COMMUNITY_SUBMISSION_GUIDE.md`](./docs/COMMUNITY_SUBMISSION_GUIDE.md), [`docs/DESIGN_PACK_AUTHORING.md`](./docs/DESIGN_PACK_AUTHORING.md) & [`docs/PHYSICAL_DEVICE_CHECKLIST.md`](./docs/PHYSICAL_DEVICE_CHECKLIST.md) — Integration, quality gates, authoring, and graduation guides
- [`examples/compiled-css-demo.html`](./examples/compiled-css-demo.html) — Minimal live preview powered directly by compiled `packages/styles/dist/monok.css`
- [`design-explorations/index.html`](./design-explorations/index.html) — Official `Sculpted Solid` visual explorations (`Crisp · Family`, `Matte · Flighty`, `Warm · Airbnb`)
