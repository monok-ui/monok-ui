# Monok UI — Master Architecture (Open Component Marketplace)

> **Product Identity**: A 100% MIT-licensed, AI-native, cross-platform **open-source component marketplace** built on a stable headless runtime, multi-design-language packs, a declarative Registry + CLI, and shared OS-native services.
>
> **Scope Boundary**: Covers foundational UI primitives, consumer mobile, AI/Agent UI, productivity SaaS, and creative motion components. **Charts / data visualization engines and rich-text (WYSIWYG) editors are explicitly out of scope.**

---

## 1. Six-Layer Marketplace Architecture

Dependency direction strictly points inward: **Marketplace knows Components → Components know Runtime → Runtime NEVER knows which Marketplace Components or Design Packs exist.**

```text
┌────────────────────────────────────────────────────────────────────────────┐
│  Layer 6 · Monok Market (Unified Static/Edge Docs & Catalog Site)          │
│  Discovery · Live Previews · Global Design Style & Platform Switchers      │
│  Independent Verification Badges (Community / Verified / Curated / Official)│
├────────────────────────────────────────────────────────────────────────────┤
│  Layer 5 · AI-Native Distribution (@monok-ui/mcp + Official Agent Skills)  │
│  MCP search/inspect/install-plan tools · llms.txt · monok-use / monok-author│
├────────────────────────────────────────────────────────────────────────────┤
│  Layer 4 · Monok Registry & CLI (@monok-ui/cli + registry-schema)          │
│  monok.manifest.json · monok.json · monok.lock                             │
│  Package-only UI distribution (package | uni-module; 0 install scripts,    │
│  no shadcn-style source copying into consumer apps)                        │
├────────────────────────────────────────────────────────────────────────────┤
│  Layer 3 · Component Implementations & Design Packs (Open / Pluggable)     │
│  Each Design Pack owns its tokens (--mk-<design>-*), Material Primitives,  │
│  and full Renderer freedom (e.g., Sculpted Solid, Editorial, Liquid Glass) │
├────────────────────────────────────────────────────────────────────────────┤
│  Layer 2 · Behavior Contracts & Platform Connectors                        │
│  @monok-ui/dom (ARIA, OverlayManager, FocusTrap, Floating UI)              │
│  @monok-ui/mp  (uni-app MP SelectorQuery, hover-class, single OverlayHost) │
│  @monok-ui/react-native + rn-reanimated + shared Native Service Bridges    │
├────────────────────────────────────────────────────────────────────────────┤
│  Layer 1 · Stable Zero-DOM Headless Core & App Environment Tokens          │
│  @monok-ui/core (Composable primitives: ControllableValue, Presence,       │
│  Collection, Selection, Toggle, Range, Field, AsyncAction, ToastQueue)     │
│  Shared Native Services Core: native/ios (Swift) + native/android (Kotlin) │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Domain Entities (Decoupled)

| Entity | Role | Example |
| :--- | :--- | :--- |
| **Component** | User problem / UI pattern | `button`, `sheet`, `flight-card`, `ai-message` |
| **Behavior Contract** | Required interaction, keyboard & a11y semantics (optional for novel community widgets) | `@monok/button@1`, `@monok/dialog@1` |
| **Design Pack** | Cohesive visual language, scoped tokens, motion rules & **Material Primitives** | `@monok/sculpted-solid` (`crisp / matte / warm`), `@monok/liquid-glass`, `@monok/editorial` |
| **Implementation** | Concrete `(Component × Design Pack × Target)` realization | `rn-ios` Liquid Glass Button |
| **Artifact** | Installable payload (`package` \| `uni-module`; native OS libraries may reference native source) | npm framework/design package, `uni_modules` |
| **Verification Record** | Independent marketplace evidence bound to `(artifactId, version, integrity, target)` | `Verified`, `Curated` |

---

## 3. Platform & Adapter Governance (Two-Tier)

- **Tier 1 · Official First-Class Targets**:
  - **React Web** (React 18/19, Next.js RSC, Electron/Tauri)
  - **Vue Web** (Vue 3.5+, Nuxt)
  - **React Native** (Fabric New Arch, Expo Dev Client, optional Reanimated + Swift/Kotlin Native Services)
  - **uni-app** (explicitly sub-targeted: `H5`, `MP-Weixin WebView`, `MP-Weixin Skyline`, `MP-Alipay`, `App-Vue iOS`, `App-Vue Android`)
- **Tier 2 · Compatibility Layer**:
  - **Light DOM Web Components (`@monok-ui/wc`)** for low-to-medium complexity primitives (`Badge`, `Card`, `Button`, `Switch`, `Checkbox`, `Progress`, `Tabs`, `Accordion`) usable in Angular, Svelte 5, SolidJS, Astro, and Vanilla HTML under strict non-destructive DOM ownership rules (never mutating framework-owned child nodes). Complex widgets (`Select`, `Combobox`, `Form`) rely on dedicated framework adapters or headless primitives.

---

## 4. Phase 0 — Five Frozen Foundation Protocols

Detailed rationale lives in [`.agents/notes/proposed/`](../.agents/notes/README.md):
1. **Identity & Versioning**: Open namespaces for Component, Contract, Design Pack, Implementation, Release; remove closed enums from core.
2. **Pure Headless Core**: Remediate Phase 1 P0 defects ([remediation note](../.agents/notes/implemented/bug-fix/2026-12-26-phase1-prototype-p0-p1-remediation.md)) and strip visual props from core behavior contracts.
3. **Design Pack & 3-Tier Token Scoping**: `--mk-app-*` → `--mk-<design>-*` → component tokens; WCAG AA `actionBackground` split; shared `OverlayManager`.
4. **Registry Manifest, Lockfile & AI Metadata**: `monok.manifest.json` (with `ai` block), `monok.json`, `monok.lock`, and minimal CLI (`add / inspect / diff / status / validate`).
5. **Quality Evidence & Sparse Validation Prototype**: Prove the full ecosystem with 5 components (`Button`, `Switch`, `Sheet`, `Tabs`, external community `FlightCard`) across 3 design languages + 2 shared native services (`Haptics`, data-driven `ActionSheet`) verified on macOS Tahoe.
