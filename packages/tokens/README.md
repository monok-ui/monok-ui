# `@monok-ui/tokens`

Single-source open design-pack token compiler and WCAG 2.1 contrast utilities (ADR-001).

- **Version**: `0.2.0`
- **License**: MIT
- **Side Effects**: `false`
- **Dependencies**: None

## Entrypoints

| Subpath | Source | Purpose |
| :--- | :--- | :--- |
| `.` | `src/index.ts` | Re-exports `./compiler` and `./contrast`. |
| `./compiler` | `src/compiler.ts` | App environment and multi-target design-pack token compilation. |
| `./contrast` | `src/contrast.ts` | WCAG 2.1 relative luminance and contrast ratio helpers. |

## Compiler API (`./compiler`)

- `defaultAppEnvironment`: Tier-1 baseline environment tokens (`accent`, `fontSans`, `direction`, `reducedMotion`, `highContrast`).
- `compileAppEnvironmentCss(env?)`: Emits `@layer monok.tokens` CSS custom properties (`--mk-app-*`).
- `compileDesignPackTokens(pack)`: Compiles any open `DesignPackTokenDefinition` (no closed global preset or design-language unions) into 4 targets:
  1. `webCss` — Scoped `--mk-<designId>-*` rules inside `@layer monok.tokens` keyed by `data-mk-design`, `data-mk-preset`, and `data-mk-mode`.
  2. `mpWxss` — Mini-Program safe class selectors (`.mk-design-<designId>--<preset>.mk-mode-<mode>`) with no `@layer` and no `px -> rpx` rewriting.
  3. `rnTs` — Runtime TypeScript module exporting `designPackTokens` and `resolveDesignPackTokens(preset?, mode?)`.
  4. `nativeJson` — Pure JSON for Swift/Kotlin `MonokNativeCore` and automated CI contrast verification.
- Exported types: `ColorMode`, `Direction`, `RnShadowSpec`, `ElevationSpec`, `SpringSpec`, `AppEnvironmentTokens`, `DesignPackModeTokens`, `DesignPackTokenDefinition`, `CompiledDesignPackTokens`.

## Contrast API (`./contrast`)

- `relativeLuminance(hex)`: Computes WCAG 2.1 relative luminance for `#rgb` or `#rrggbb` hex strings.
- `contrastRatio(hexA, hexB)`: Returns the contrast ratio between two hex colors.
- `meetsWcagAA(fg, bg, largeText?)`: Checks `>= 4.5` (or `>= 3.0` when `largeText` is `true`).

## Scripts

```sh
pnpm --filter @monok-ui/tokens run build
pnpm --filter @monok-ui/tokens run typecheck
```

## License

MIT
