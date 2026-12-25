# Agent Note: Multi-Design-Language Modeling, Material Primitives & Token Scoping

Status: proposed

## Problem

In an open component marketplace, "multiple design languages" goes far beyond swapping primary colors or light/dark mode. A `Button` in **Sculpted Solid** (raised solid surface, subtle vertical sheen, top rim highlight, async morph), **Editorial** (two-layer clipped roll-up text + rotating arrow), **Liquid Glass** (optical refraction + specular lens), and **Swiss Industrial** (mechanical housing + spring keycap) requires completely different internal DOM/View trees and motion choreography.

At the same time:
1. The current Phase 1 prototype hardcodes first-pack visual concepts inside `@monok-ui/core` (`ButtonVariant`, `ButtonSize`, `doneDurationMs`) and `@monok-ui/tokens` (`ThemePresetName = 'crisp' | 'matte' | 'warm'`, `primaryTop`, `grooveCss`).
2. Global CSS variables (`--mk-surface`, `--mk-primary`) collide when two design languages coexist on the same page.
3. Measured WCAG contrast on Phase 1 button colors falls short of AA 4.5:1 for 13px white text (`#007AFF` = 4.02:1, `#1E8BFF` = 3.39:1, `#24B45A` = 2.71:1, `#E54D35` = 3.86:1).

## Proposal

### 1. Three Distinct Visual Layers
- **Theme** (parameters inside a design language): e.g., Light / Dark / Brand overrides, or `crisp / matte / warm` presets inside `@monok/sculpted-solid`.
- **Design Language (Design Pack)**: Independent package/registry item owning its tokens, motion curves, typography rules, and **Material Primitives** (e.g., Solid owns `RaisedSurface`, `InsetWell`, `RimHighlight`; Glass owns `GlassSurface`, `RefractionLayer`; Swiss owns `MechanicalHousing`, `SpringKeycap`).
- **Implementation (Renderer)**: Owns full DOM/View structure and animation rendering while consuming shared Headless Behavior Controllers from `@monok-ui/core`.

### 2. Strip Visual Coupling From Core Behavior Contracts
- `@monok-ui/core` exposes pure behavior (`ButtonBehavior`: `disabled`, `onPress`; `AsyncActionBehavior`: `pending`, `onAction`, `completed`) and composable atomic primitives (`ControllableValue`, `Presence`, `Collection`, `Selection`, `Toggle`, `Range`, `Field`, `ToastQueue`) extracted only when reused by 2+ real components.
- Visual props (`variant`, `size`, `doneDurationMs`, `textEffect`, `glassTint`) live strictly in each Design Pack's component implementation.
- Classify behavior into 3 tiers: **Required semantics** (enforced by contract: a11y, focus, disabled, value change), **Optional capabilities** (declared: drag, swipe, haptics), and **Design details** (unconstrained: particles, refraction, morphing). Actions that change confirmation semantics (e.g., hold-to-confirm payment) use a distinct behavior contract with keyboard equivalence.

### 3. Three-Tier Scoped Tokens & Same-Page Coexistence
1. **App / Environment Tokens** (minimal shared core): `--mk-app-accent`, `--mk-app-font`, `--mk-app-direction`, plus mode (`light`/`dark`), font scaling, reduced motion, and high-contrast preferences.
2. **Design Language Tokens** (namespaced per Design Pack): `--mk-solid-surface-raised`, `--mk-solid-rim-highlight`, `--mk-glass-tint`, scoped via `[data-mk-design="solid"][data-mk-mode="light"]` on Web and design-pack Context on RN.
3. **Component Tokens**: `--mk-solid-button-bg`, `--mk-solid-button-pressed-scale`.

Portals/Overlays explicitly inherit the caller's design-language scope, while sharing a single app-wide `OverlayManager` (Escape routing, scroll lock, focus trap).

### 4. Official Flagship Aesthetic Baseline (`Sculpted Solid`) & WCAG AA Split
Keep **Sculpted Solid** (`crisp` default, plus `matte` and `warm` presets — zero background blur/glassmorphism, inset hairlines avoiding nested gray box-in-box clutter, sculpted sheen + rim lighting + soft elevation shadows) as Monok's flagship first official Design Pack.

Split semantic color tokens to guarantee >= 4.5:1 WCAG AA readability on 13px button labels while preserving vibrant brand accents:
- `accent`: decorative icons, indicators, charts, focus rings
- `actionBackground` / `actionTop` / `actionBottom` / `actionForeground`: calibrated interactive button surfaces meeting >= 4.5:1 contrast with white/dark text
- `successBackground` / `successForeground`: calibrated completion states

## Alternatives considered

### Slot-injection universal template across all design languages
Attempting to let every design language swap sub-parts via core slots (`beforeSurface`, `rimLayer`, `maskLayer`, `refractionOverlay`) recreates the leaky abstraction of a universal Style IR and severely constrains creative layout and motion innovations. Keep slots for *within-implementation* customization (`leadingIcon`, `trailing`, `header`), and give each design language a full Renderer.

### Single global `--mk-*` CSS variable namespace
Causes silent visual corruption whenever a user mixes components from two Design Packs (e.g., a Solid form with a Liquid Glass floating dock) on the same page.

## Acceptance criteria

- `ButtonBehavior` and `AsyncActionBehavior` contain zero visual `variant`, `size`, or `doneDurationMs` fields.
- `Sculpted Solid` (`crisp/matte/warm`) and `Editorial` (two-layer roll-up DOM) Buttons both consume the exact same `useButtonBehavior()` controller and pass the same `@monok/button` behavioral conformance tests.
- Two Design Packs render side-by-side on one page (including portaled dialogs/sheets) without CSS variable collisions or broken Escape/scroll-lock coordination.
- Every `actionBackground` / `actionForeground` pair in `Sculpted Solid` passes >= 4.5:1 contrast.

## Risks

- **Design Pack duplication**: Letting every Design Pack author its own Renderers increases initial implementation work per pack, mitigated by Material Primitives shared within each pack and optional Codegen for simple Class 1 structures.
- **Perceived visual shift from AA contrast tuning**: Slightly deepening `#007AFF` / `#24B45A` / `#E54D35` on small button backgrounds requires careful visual tuning so `Crisp` and `Warm` retain their crisp flagship vibrancy.
