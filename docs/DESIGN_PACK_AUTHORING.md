# Design Pack Authoring Guide

> **Notice (2027-01-02):** This guide describes the **existing** Design Packs under `design-packs/` (fixes only during migration). New works follow [independent styles and feature components](../.agents/notes/proposed/architecture/2027-01-02-independent-styles-and-feature-components.md). A new authoring guide will be written after step 3 of that note (once GlowTile proves the package layout).

Monok UI separates **behavior contracts** (`@monok-ui/core`) from **visual design languages** (`design-packs/*`). Any contributor can author an independent, MIT-licensed Design Pack—without registering it in any global union or editing `@monok-ui/core` or `@monok-ui/tokens`.

## 1. Open Scoping & Zero Closed Unions

Every Design Pack owns an isolated CSS namespace keyed by its short `designId` (for example `"solid"`, `"editorial"`, `"glass"`, or `"paper"`):

- **DOM scope attribute**: `[data-mk-design="<design>"]` (plus optional `[data-mk-preset="<preset>"]` and `[data-mk-mode="light" | "dark"]`).
- **CSS custom properties**: strictly prefixed with `--mk-<design>-*` (never override `--mk-solid-*`, `--mk-editorial-*`, `--mk-glass-*`, or unprefixed `:root` variables).
- **Cascade layers**: wrap token declarations in `@layer monok.tokens` and component rules in `@layer monok.components` so multiple design packs coexist safely on the same page.
- **Side effects declaration**: every Design Pack `package.json` exporting CSS must declare `"sideEffects": ["**/*.css"]` (and `"**/*.wxss"` if exporting Mini-Program stylesheets). Never set `"sideEffects": false`—[`scripts/verify-package-boundaries.ts`](../scripts/verify-package-boundaries.ts) fails on violations.

### Zero Closed Unions Invariant

Core and token packages **never** enumerate closed design-language or preset unions. [`scripts/verify-package-boundaries.ts`](../scripts/verify-package-boundaries.ts) actively scans `packages/core/src/**` and `packages/tokens/src/**` and blocks any declaration of:

- `ThemePresetName`
- `DesignLanguageName`
- `DesignPackName`
- `DesignPackId`
- `PresetName`

Design Pack identifiers remain open `string` keys across the entire toolchain.

## 2. Package Layout & `tokens.json` Schema

Recommended layout under `design-packs/<pack-slug>/`:

```text
design-packs/<pack-slug>/
  package.json
  tokens.json
  README.md
  scripts/
    build.ts
  dist/
    index.css
    tokens.web.css
    tokens.native.json
    button.css
    card.css
    ...
```

`tokens.json` conforms to `DesignPackTokenDefinition` in [`packages/tokens/src/compiler.ts`](../packages/tokens/src/compiler.ts):

```json
{
  "designId": "paper",
  "name": "Paper",
  "defaultPreset": "linen",
  "presets": {
    "linen": {
      "light": {
        "colors": {
          "canvas": "#FAF8F5",
          "surface": "#FFFFFF",
          "fgPrimary": "#1A1918",
          "fgSecondary": "#52504C",
          "fgMuted": "#625F5A",
          "accent": "#1A1918",
          "actionBackground": "#1A1918",
          "actionForeground": "#FAF8F5",
          "successBackground": "#146C43",
          "successForeground": "#FFFFFF",
          "dangerBackground": "#A61C1C",
          "dangerForeground": "#FFFFFF",
          "border": "rgba(26, 25, 24, 0.16)"
        },
        "radii": { "button": 2, "card": 4, "inner": 2, "control": 2, "badge": 2 },
        "spacing": { "1": 4, "2": 8, "3": 12, "4": 16, "5": 20, "6": 24 },
        "typography": {
          "fontSans": "Georgia, \"Times New Roman\", serif",
          "sizes": { "xs": 11, "sm": 13, "md": 15, "lg": 18, "xl": 24 }
        },
        "elevations": {
          "card": "none",
          "floating": "0 12px 32px rgba(26, 25, 24, 0.12)"
        },
        "motion": {
          "sheet": {
            "cssEasing": "cubic-bezier(0.22, 1, 0.36, 1)",
            "durationMs": 260,
            "rn": { "damping": 28, "stiffness": 260, "mass": 1 }
          }
        }
      },
      "dark": {
        "colors": { "...": "..." },
        "radii": { "...": "..." },
        "spacing": { "...": "..." },
        "typography": { "...": "..." },
        "elevations": { "...": "..." },
        "motion": { "...": "..." }
      }
    }
  }
}
```

Compile `tokens.json` with `compileDesignPackTokens()` from [`packages/tokens/src/compiler.ts`](../packages/tokens/src/compiler.ts):

- `compiled.webCss` → `dist/tokens.web.css` (scoped `--mk-<designId>-*` inside `@layer monok.tokens`).
- `compiled.mpWxss` → `dist/mp/tokens.wxss` (WXSS-safe class selectors `.mk-design-<designId>--<preset>.mk-mode-<mode>`, no `@layer`, no `px -> rpx`).
- `compiled.rnTs` → compact React Native runtime token object with `resolveDesignPackTokens(preset, mode)`.
- `compiled.nativeJson` → `dist/tokens.native.json` for Swift/Kotlin `MonokNativeCore` and CI contrast audits.

Export every individual component CSS file plus `./index.css`, `./tokens.css`, and `./tokens.json` in `package.json`.

## 3. Token Parity Checking with `diffDesignPackTokens`

When porting components across design packs or validating a new pack against an existing baseline (such as `editorial` vs `sculpted-solid`), use `diffDesignPackTokens` and `formatTokenDiffReport` from [`packages/tokens/src/diff.ts`](../packages/tokens/src/diff.ts):

```ts
import fs from 'node:fs';
import {
  diffDesignPackTokens,
  formatTokenDiffReport,
  type DesignPackTokenDefinition,
} from '@monok-ui/tokens';

const basePack = JSON.parse(
  fs.readFileSync('design-packs/editorial/tokens.json', 'utf8')
) as DesignPackTokenDefinition;
const targetPack = JSON.parse(
  fs.readFileSync('design-packs/my-pack/tokens.json', 'utf8')
) as DesignPackTokenDefinition;

const diff = diffDesignPackTokens(basePack, targetPack, {
  basePreset: 'ink',
  targetPreset: 'linen',
  mode: 'dark',
});

console.log(formatTokenDiffReport(diff));
if (diff.onlyInBase.length > 0) {
  console.warn('Missing semantic keys:', diff.onlyInBase);
}
```

`diffDesignPackTokens` compares six token categories (`colors`, `radii`, `spacing`, `typography.sizes`, `elevations`, `motion`) with zero DOM globals and zero closed design-pack unions.

## 4. WCAG 2.1 AA Contrast Gate (`>= 4.5:1`)

Run the contrast gate after adding or editing any `design-packs/*/tokens.json`:

```powershell
pnpm exec tsx scripts/verify-token-contrast.ts
```

[`scripts/verify-token-contrast.ts`](../scripts/verify-token-contrast.ts) automatically discovers every `design-packs/*/tokens.json` and checks each preset and mode (`light` / `dark`) against `>= 4.5:1` WCAG AA normal-text contrast:

| Pair | Requirement |
| :--- | :--- |
| `(actionBackground, actionForeground)` | **Required** |
| `(successBackground, successForeground)` | **Required** |
| `(actionTop, actionForeground)` | Checked when `actionTop` is defined |
| `(actionBottom, actionForeground)` | Checked when `actionBottom` is defined |
| `(inkTop, inkForeground)` | Checked when `inkTop` is defined |
| `(inkBottom, inkForeground)` | Checked when `inkBottom` is defined |

Rules to keep CI green:

- All audited keys must be solid hex colors (`#RGB` or `#RRGGBB`); `rgba(...)` or CSS variables fail the parser.
- Run [`verify-token-contrast.ts`](../scripts/verify-token-contrast.ts) even for translucent optical packs—keep solid action/success/ink tokens separate from translucent `surface`/`border` tokens.
- Note on thresholds: both `scripts/verify-token-contrast.ts` and [`packages/tokens/src/contrast.ts`](../packages/tokens/src/contrast.ts) use the WCAG 2.1 sRGB linearization threshold `0.04045`. Keep border-line pairs comfortably above `4.5:1` (e.g., `>= 4.7:1`).

## 5. RTL Logical CSS

All component stylesheets must work cleanly under both `dir="ltr"` and `dir="rtl"` without duplicating layout rules:

- Replace physical properties with CSS logical equivalents:
  - `margin-left` / `margin-right` → `margin-inline-start` / `margin-inline-end` / `margin-inline`
  - `padding-left` / `padding-right` → `padding-inline-start` / `padding-inline-end` / `padding-inline`
  - `border-left` / `border-right` → `border-inline-start` / `border-inline-end`
  - `left` / `right` → `inset-inline-start` / `inset-inline-end`
  - `width` / `height` → `inline-size` / `block-size` (and `max-inline-size` / `min-inline-size`)
  - `text-align: left` / `right` → `text-align: start` / `end`
- Only use `[dir="rtl"]` overrides for CSS values that do not auto-mirror, such as `transform: translateX(...)` (e.g., switch thumbs) or `env(safe-area-inset-left/right)`.
- Prefer `border-inline-start` accents on toasts, timelines, and error summaries so directional emphasis flips automatically in Arabic/Hebrew layouts.

## 6. Forced Colors & High Contrast (`forced-colors: active`)

Every component stylesheet in every Design Pack must include a `@media (forced-colors: active)` block that maps surfaces, borders, text, and interactive states to CSS system colors:

- Backgrounds & text: `Canvas`, `CanvasText`, `ButtonText`.
- Selected/active/completed/danger emphasis: `Highlight` and `HighlightText` (and `LinkText` for jump links such as `error-summary`).
- **Text backplate guard on `Highlight` fills**: when painting an active/selected/highlighted surface with `background: Highlight; color: HighlightText;`, also set `forced-color-adjust: none;` on that state selector—otherwise browsers draw a `Canvas` backplate behind the text that covers the `Highlight` fill. Keep `forced-color-adjust: none` tightly scoped to the painted element (never on an ancestor container that holds submenus or unrelated content).
- Disabled states: set `opacity: 1` and map color/border to `GrayText` so controls remain legible.
- Remove decorative shadows (`box-shadow: none`) and ensure `:focus-visible` uses `outline: 2px solid Highlight`.
- **Optical packs**: always explicitly set `backdrop-filter: none; -webkit-backdrop-filter: none;` inside `@media (forced-colors: active)`.

## 7. Optical vs Zero-Blur Fallback Policies

Choose a surface strategy deliberately and enforce it uniformly across every component module in the pack:

| Pack | Strategy | Component Modules | Required Media/Supports Blocks |
| :--- | :--- | :---: | :--- |
| [`@monok-ui/design-editorial`](../design-packs/editorial/README.md) | **Zero-blur** (ink, serif, `0px` radii, flat hairlines) | 14 | `@media (prefers-reduced-motion: reduce)` (when animated), `@media (forced-colors: active)`. **Zero `backdrop-filter` declarations anywhere.** |
| [`@monok-ui/design-liquid-glass`](../design-packs/liquid-glass/README.md) | **Optical** (`backdrop-filter`: blur, refraction and tone, from the pack's `material.css`) | 87 | A pack with blur **must** ship all three fallbacks: `@supports not (backdrop-filter: blur(1px))`, `@media (prefers-reduced-transparency: reduce)` (`backdrop-filter: none`), and `@media (forced-colors: active)` (`backdrop-filter: none` + system colors). |
| [`@monok-ui/design-nocturne`](../design-packs/nocturne/README.md) | **Zero-blur** (opaque graphite, lit edges, colored light) | 2 | `@media (prefers-reduced-motion: reduce)`, `@media (forced-colors: active)`. **Zero `backdrop-filter` declarations anywhere.** |
| `sculpted-solid` (default pack) | **Zero-blur tactile** (crisp solids, subtle elevation shadows) | Baseline pack | `@media (prefers-reduced-motion: reduce)` (when animated), `@media (forced-colors: active)`. |

For optical packs, always define opaque fallback tokens in `tokens.json`:

- `solidFallbackBg` / `solidFallbackBorder` (used under `@supports not (backdrop-filter: blur(1px))`).
- `reducedBg` / `reducedBorder` (used under `@media (prefers-reduced-transparency: reduce)`).

## 8. Build & Verification Checklist

```powershell
# Build your design pack
pnpm --filter @monok-ui/design-<pack-slug> run build

# Verify contrast, package boundaries, and documentation links
pnpm exec tsx scripts/verify-token-contrast.ts
pnpm exec tsx scripts/verify-package-boundaries.ts
pnpm exec tsx scripts/verify-md-links.ts
```

## Related Documentation

- [ADR-001 Styling Architecture](./ADR-001-STYLING.md)
- [Community Submission Guide](./COMMUNITY_SUBMISSION_GUIDE.md)
- [Testing & Quality Gates](./TESTING_AND_QUALITY_GATES.md)
