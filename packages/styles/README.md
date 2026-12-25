# `@monok-ui/styles`

Official default styling bundle for Monok UI, shipping the **Sculpted Solid** Design Pack artifacts for Web CSS, uni-app / WeChat Mini-Program WXSS, and React Native (see [ADR-001](../../docs/ADR-001-STYLING.md)).

- **License**: MIT
- **Side effects**: `["**/*.css", "**/*.wxss"]` (preserves CSS and WXSS imports under bundler tree-shaking)

## Package Exports

From [`package.json`](./package.json):

| Subpath | Artifact | Target |
| --- | --- | --- |
| `@monok-ui/styles/monok.css` | `./dist/monok.css` | Web CSS (copied from `design-packs/sculpted-solid/dist/index.css`) |
| `@monok-ui/styles/mp/monok.wxss` | `./dist/mp/monok.wxss` | Mini-Program / uni-app WXSS (no `@layer`, no attribute combinators) |
| `@monok-ui/styles/rn` | `./dist/rn.js` + `./dist/rn.d.ts` | React Native style helpers & token resolvers |

## Re-exported React Native API (`./rn`)

[`src/rn.ts`](./src/rn.ts) re-exports directly from `@monok-ui/design-sculpted-solid/rn`:

- **Tokens & resolvers**: `designPackTokens`, `resolveSolidTokens`, `solidStaticRnStyles`
- **Component style builders**: `getSolidBadgeRnStyles`, `getSolidButtonRnStyles`, `getSolidCardRnStyles`, `getSolidCheckboxRnStyles`, `getSolidInputRnStyles`, `getSolidSheetRnStyles`, `getSolidSwitchRnStyles`, `getSolidTabsRnStyles`
- **Types**: `RnStyleRecord`, `SolidBadgeTone`, `SolidButtonSize`, `SolidButtonVariant`, `SolidPresetName`

## Usage

### Web CSS

```ts
import '@monok-ui/styles/monok.css';
```

Scope a subtree with `data-mk-design="solid"`, optional `data-mk-preset`, and `data-mk-mode`:

```html
<div data-mk-design="solid" data-mk-preset="crisp" data-mk-mode="light">
  <!-- Monok UI components -->
</div>
```

### uni-app / Mini-Program WXSS

Import once in `App.vue` (or page styles):

```css
@import '@monok-ui/styles/mp/monok.wxss';
```

Apply the matching class tokens via `buildMpDesignClasses()` from `@monok-ui/mp/helpers`.

### React Native

```ts
import { resolveSolidTokens, getSolidButtonRnStyles } from '@monok-ui/styles/rn';

const tokens = resolveSolidTokens('crisp', 'light');
const buttonStyles = getSolidButtonRnStyles(tokens, { variant: 'primary', size: 'md' });
```

## Build

```sh
pnpm --filter @monok-ui/styles run build
```

[`scripts/copy-assets.ts`](./scripts/copy-assets.ts) copies the compiled CSS and WXSS artifacts from `design-packs/sculpted-solid/dist/` into `dist/`, then compiles `src/rn.ts` with `tsc -p tsconfig.json`.
