# Agent Note: Multi-Design-Language Modeling, Material Primitives & Token Scoping

Status: implemented — Three distinct Design Packs (`sculpted-solid`, `editorial`, `liquid-glass`) coexist on the same page with scoped `--mk-<design>-*` tokens, open token compilation, and 72/72 WCAG AA contrast checks passing.

## Problem

In an open component marketplace, "multiple design languages" requires genuinely different internal DOM/View structures, motion choreography, and surface treatments — not just color swaps. The Phase 1 prototype hardcoded first-pack visual enums in `@monok-ui/core` and `@monok-ui/tokens` (`ThemePresetName`), risked CSS variable collisions across design languages, and shipped sub-AA button text contrast.

## Decision

1. **Pure headless behavior contracts (`@monok-ui/core`)**: Visual props (`variant`, `size`, `doneDurationMs`) live strictly inside Design Pack implementations. Core exposes pure contracts (`ButtonBehavior`, `AsyncAction`, `Switch`, `Checkbox`, `Input`, `Tabs`, `Accordion`, `Dialog/Sheet`, `Select`, `Slider`, `PinInput`, `NumberInput`, `CommandPalette`, `HoldToConfirm`, `ToastQueue`, `Tooltip`, `Popover`, `Progress`, `SwipeRow`, `Rating`, `Pagination`, `Collapsible`).
2. **Open 3-tier token compiler (`@monok-ui/tokens`)**: Compiles any Design Pack `tokens.json` into 4 targets (`tokens.web.css`, `tokens.mp.wxss`, `tokens.rn.ts`, `tokens.native.json`) with zero closed design-language/preset unions (enforced by `scripts/verify-package-boundaries.ts`).
3. **Scoped CSS namespaces & same-page coexistence**:
   - `design-packs/sculpted-solid/` uses `[data-mk-design="solid"]` and `--mk-solid-*` (`crisp`, `matte`, `warm` presets, zero `backdrop-filter`).
   - `design-packs/editorial/` uses `[data-mk-design="editorial"]` and `--mk-editorial-*` (two-layer roll-up DOM structure over `@monok/button@1`).
   - `design-packs/liquid-glass/` uses `[data-mk-design="glass"]` and `--mk-glass-*` (optical lens styling with `@supports not (backdrop-filter: ...)` and `@media (prefers-reduced-transparency: reduce)` solid fallbacks).
   - Portaled dialogs/sheets inherit the caller's design scope while sharing one global `OverlayManager`.
4. **WCAG AA contrast split**: Decorative `accent` is separated from text-bearing `actionBackground` / `actionTop` / `actionBottom` / `actionForeground`, `successBackground` / `successForeground`, and `inkTop` / `inkBottom` / `inkForeground`, verified `>= 4.5:1` across all 3 Design Packs (72/72 pairs passing).

## Alternatives considered

### Slot-injection universal template across all design languages
Rejected because forcing every design language into a shared slot skeleton recreates a leaky universal Style IR and constrains structural and motion creativity.

### Single global `--mk-*` CSS variable namespace
Rejected because mixing two Design Packs on the same page (e.g., Sculpted Solid form + Liquid Glass dock) would corrupt CSS custom properties silently.

## Consequences

- Adding a new Design Pack requires zero edits to `@monok-ui/core` or `@monok-ui/tokens`.
- `examples/marketplace-catalog.html` and `packages/conformance/src/adapters-conformance.test.ts` demonstrate live same-page multi-design coexistence.
- Maintaining separate renderers per Design Pack trades higher per-pack authoring effort for unrestricted visual craft, kept manageable by shared CSS/RN helpers within each pack.
