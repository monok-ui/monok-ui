# `@monok-ui/liquid-glass`

Liquid Glass independent style for Monok UI (`prefix: glass`, MIT, 62 components) targeting **React**, **Vue**, **Angular**, and **React Native** (`>= 0.79`). See [SPEC.md](./SPEC.md) for the visual and motion spec.

## Install

```sh
pnpm add @monok-ui/liquid-glass
```

Frameworks and `react-native-svg` are optional peer dependencies.

## Usage

```tsx
import { Button } from '@monok-ui/liquid-glass/react/button';
import '@monok-ui/liquid-glass/styles.css';

export function SaveButton() {
  return <Button onPress={() => Promise.resolve()}>Save</Button>;
}
```

- **Vue**: `import { Button } from '@monok-ui/liquid-glass/vue/button';`
- **Angular**: `import { Button } from '@monok-ui/liquid-glass/angular/button';` (`<mk-glass-button>`)
- **React Native**: wrap the app root in `Theme` from `@monok-ui/liquid-glass/react-native` and import per-component subpaths (e.g. `@monok-ui/liquid-glass/react-native/button`).
- **Motion (web)**: call `enableGlassMotion()` from `@monok-ui/liquid-glass/motion` for drag and morph interactions.
- **Per-component CSS**: `@monok-ui/liquid-glass/styles/<component>.css` (or `@monok-ui/liquid-glass/styles.css` for all).
- **Theme**: components work on the web without a provider and follow `prefers-color-scheme`; wrap a subtree in `Theme` (`mode`, `preset`, `messages`) to override.

## Build & check

```sh
pnpm --filter @monok-ui/liquid-glass run build
pnpm --filter @monok-ui/liquid-glass run typecheck
```
