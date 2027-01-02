# `@monok-ui/liquid-glass`

Liquid Glass style for Monok UI (`prefix: glass`, MIT, 23 components) for **React**. The glass bends, frosts and lights what is behind it. It is a port of [Glisse](https://github.com/0kzh/glisse) by Kelvin Zhang, see [LICENSE-THIRD-PARTY](./LICENSE-THIRD-PARTY). Look and behavior are in [SPEC.md](./SPEC.md).

## Install

```sh
pnpm add @monok-ui/liquid-glass
```

## Usage

```tsx
import { Button } from '@monok-ui/liquid-glass/react/button';
import '@monok-ui/liquid-glass/styles.css';

export function SaveButton() {
  return <Button variant="filled" onClick={() => console.log('saved')}>Save</Button>;
}
```

- **Styles**: import `styles.css` once. The parts under `styles/*.css` depend on each other and on their order.
- **Light and dark**: the nearest `data-theme="light"` or `data-theme="dark"` decides. Without one, the system does. No provider is needed.
- **Theme variables** (`--mk-glass-*`) are set on the outermost `.mk-glass`. Put that class on your `<body>` to change them in one place, or set them on a component through `style`.
- **Pictures behind glass**: mark them with `data-mk-glass-backdrop`, so that they bend in every browser. Without the mark only Chromium bends the page, and the others frost it.
- **No bending**: `data-mk-glass-refraction="off"` on any ancestor.
- **Text**: every built-in English text has a prop, such as `closeLabel` or `clearLabel`.

## Build & check

```sh
pnpm --filter @monok-ui/liquid-glass run build
pnpm --filter @monok-ui/liquid-glass run typecheck
pnpm --filter @monok-ui/conformance exec vitest run --project liquid-glass
```
