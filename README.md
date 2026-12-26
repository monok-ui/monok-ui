# Monok UI

> 100% MIT-licensed, AI-native, open-source cross-platform component marketplace and runtime ecosystem for **Web (React, Vue, Angular, Web Components)**, **uni-app (Mini-Programs, H5, App)**, and **React Native (JS, Animated/Reanimated, Native iOS/Android)**.

- **Multi-design-language by design**: Separate zero-DOM Behavior Contracts from Design Packs (`--mk-<design>-*` tokens + full Renderer freedom) with 3 packs coexisting on one page: **`Sculpted Solid`** (official flagship zero-blur default: `crisp` / `matte` / `warm`), **`Editorial`** (two-layer roll-up), and **`Liquid Glass`** (optical lens + solid graded fallbacks).
- **Documentation site**: Live at [monok-ui.github.io](https://monok-ui.github.io/) (source: [`monok-ui/monok-ui.github.io`](https://github.com/monok-ui/monok-ui.github.io)), covering Quick Starts, Learn, Guides, Reference, and the hosted marketplace showcase.
- **Lightweight Git-driven marketplace**: Static/edge community site ([`website/`](./website/)) with zero backend DB; component requests route directly to GitHub Issues ([`.github/ISSUE_TEMPLATE/`](./.github/ISSUE_TEMPLATE/)), submissions validate against [`@monok-ui/registry-schema`](./packages/registry-schema/).
- **AI-native distribution**: Ships [`@monok-ui/mcp`](./packages/mcp/), generated [`registry/llms.txt`](./registry/llms.txt), and official Agent Skills ([`skills/monok-use`](./skills/monok-use/SKILL.md), [`skills/monok-author`](./skills/monok-author/SKILL.md)).
- **Explicit scope**: Foundational primitives, forms, overlays, AI/Agent UI, consumer mobile, and productivity SaaS are in scope. Charts/data-viz engines and rich-text editors stay out of scope (composable with third-party libraries).

## Component status

Twelve components are ready to try: Button, Input, Checkbox, Switch, Select, Combobox, DropdownMenu, Popover, Tooltip, Dialog, Tabs and Toast. Each one runs on the shared state machines in `core`. Browser behavior lives once in `dom`.

| Platform | Package | Components | Acceptance tests |
| --- | --- | --- | --- |
| React | `@monok-ui/react` | 12 | Chromium, Firefox, WebKit |
| Vue | `@monok-ui/vue` | 12 | The same suite as React |
| Angular | `@monok-ui/angular` | 12 | The same suite as React |
| React Native | `@monok-ui/react-native` | 12 | iPhone simulator and Android emulator (both run by hand), Chromium through react-native-web |
| uni-app | `@monok-ui/mp` | 12 | H5 build on a phone screen. The WeChat build is compiled only |
| Plain HTML | `@monok-ui/wc` | 6 | Chromium, Firefox, WebKit |

WeChat itself and physical phones are not tested yet. Everything else in this repository is experimental. Nothing is published to npm yet.

```sh
pnpm run test:browser              # Acceptance tests for every platform. ENGINE=firefox or webkit switches browser
pnpm run check:examples            # Compiles the documentation examples per platform
pnpm run pack:platform vue         # Packs one platform to try it in an app
pnpm --filter @monok-ui/conformance run test:install   # Installs every platform into an empty app from a local npm registry

# On a running Android emulator, with ANDROID_HOME set
pnpm --filter @monok-ui/conformance run build:android D:/mk
pnpm --filter @monok-ui/conformance run test:android

# On a Mac with Xcode and CocoaPods. List simulator ids with: xcrun simctl list devices
pnpm --filter @monok-ui/conformance run build:ios /tmp/mk <simulator id>
pnpm --filter @monok-ui/conformance run test:ios /tmp/mk <simulator id>
```

## Workspace Layout (19 Packages)

```text
packages/
├── core/              # Zero-DOM behavior kernel + 136 named subpaths (137 exports incl. retry-after, shell-quote, json-pointer, external-link-rel, base64-url, csp-nonce, slug-utils, chunk-pager, csv-safe, ratio-clamp, duration-format, safe-redirect, initials-avatar, env-key-validate, semver-2, file-accept, url-query, retry-backoff, privacy-mask, step-queue, byte-format, debounce-query, text-truncate, shortcut-match, scroll-lock, stepper-nav, sticky-header, batch-select, scroll-spy, hotkey-scope, focus-scope, action-bar, copy-feedback, steps-progress, unified-timer, inline-notice, segment-group, json-tree, listbox, qr-card, marquee, color-area, confirm-queue, stepper-form, disclosure-group, inline-confirm, undo-toast, countdown-button, idle-timer, split-button, floating-panel, filter-builder, stopwatch, shortcut-recorder, angle-slider, grid-list, network-status, notification-inbox, streaming-buffer, drop-zone, progress-circle, range-slider, menubar, search-field, color-swatch, navigation-rail, time-field, callout, password-strength, pull-refresh, async-validator, relative-time, avatar, toast promise/dedupe, breadcrumbs, long-press, tag-input, i18n, meter, reorder, toolbar)
├── dom/               # Shared per-document OverlayManager + LiveAnnouncer ZWSP singleton + Hotkeys binder + ErrorSummary focus + SSR media/clipboard helpers + IME guards
├── tokens/            # Open 3-tier Token Compiler (Web CSS, MP WXSS, RN TS, Native JSON) + Design Pack diff + strict WCAG 2.1 (0.04045) checker
├── styles/            # Official default Sculpted Solid CSS/WXSS & compact RN style re-exports
├── react/             # React 18/19 adapter ('use client' 100%, IME 100%, 0 physical inline styles, Waves 1–68, 220 registry targets)
├── vue/               # Vue 3.5+ adapter (useId, IME 100%, 0 physical inline styles, Waves 1–68 parity, 162 registry targets)
├── angular/           # Angular 17–19 Signals adapter + real CVA (100 standalone components milestone!, 81 registry targets)
├── react-native/      # RN adapter (52 registry targets incl. wave37/wave42/wave48/wave50/wave55/wave65, 120Hz Sheet, 38/38 native bridge parity)
├── mp/                # uni-app & Mini-Program connector (51 zero-DOM modules, 122 easycom SFCs, 151 tests)
├── wc/                # Tier-2 non-destructive Light DOM Web Components (74 elements + /register, 187 tests; Svelte 5/Solid/Astro/Vanilla interop)
├── registry-schema/   # Strict TypeScript schemas & validators (monok.manifest.json, monok.lock, VerificationRecord)
├── cli/               # Declarative monok CLI (init, list, search ranked --json, stats --json, doctor, validate, inspect, add, status, diff)
├── mcp/               # Read-only stdio JSON-RPC 2.0 MCP server (5 tools incl. ranked search_components & compare_design_packs) + llms.txt generator
└── conformance/       # Automated cross-framework, IME, Hotkeys, Wizard, History, Retry/Pointer/Base64URL Vitest suite (254 tests; 651 repo-wide across 89 files!)

design-packs/
├── sculpted-solid/    # Official zero-blur flagship Design Pack (crisp/matte/warm, 58 component CSS modules + WXSS, prefers-contrast, scrollbar-gutter, field-sizing, RTL logical CSS, forced-colors HCM)
├── editorial/         # Second Design Pack (zero-blur, 56 component stylesheets under --mk-editorial-*, RTL logical CSS, forced-colors HCM)
└── liquid-glass/      # Optional 3rd Design Pack (55 optical stylesheets + @supports / reduced-transparency / forced-colors fallbacks)

native/
├── ios/               # Pure Swift MonokNativeCore (38 modules incl. Slug, CsvEscape, Duration, Semver, RetryAfter, JsonPointer, Base64Url; Tahoe Swift 6.3.3 39/39 warning-free + Simulator BUILD SUCCEEDED)
├── android/           # Pure Kotlin monok.core (38 modules incl. Slug, CsvEscape, Duration, Semver, RetryAfter, JsonPointer, Base64Url; Tahoe kotlinc android-36 -Werror + JDK 17 JVM 224/224)
└── bridges/
    ├── rn-native/     # @monok-ui/rn-native Expo Modules bridge (38/38 module parity, 34/34 Vitest)
    └── uni-native/    # uni_modules/monok-native-services UTS plugin (38/38 module parity across iOS/Android/MP-Weixin/Web)

registry/              # 219 MIT manifests (529 target impls / 505 preview milestone!, 445 verified exports, 243 hashed/verified source files, 39 community templates), index.json & llms.txt
website/               # Independent lightweight static marketplace website prototype (zero backend DB, EN/中文/العربية, auto-RTL, URL query sync, Export Filtered JSON, detail modal focus trap + Arrow nav, ranked search + sort, pack compare, trust ribbon, Has Native & @community filters, Copy AI Context, ? shortcuts, 831 smoke checks!)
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
