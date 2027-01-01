# `@monok-ui/sculpted-solid`

Sculpted Solid independent style for Monok UI (`prefix: solid`, MIT, 62 components) targeting **React**, **Vue**, **Angular**, and **React Native** (`>= 0.79`). Zero `backdrop-filter`; presets `crisp` (default), `matte`, and `warm`, each with `light` and `dark` modes. See [SPEC.md](./SPEC.md) for the visual spec.

## Install

```sh
pnpm add @monok-ui/sculpted-solid
```

Frameworks and `react-native-svg` are optional peer dependencies.

## Usage

```tsx
import { Button } from '@monok-ui/sculpted-solid/react/button';
import '@monok-ui/sculpted-solid/styles.css';

export function SaveButton() {
  return <Button onPress={() => Promise.resolve()}>Save</Button>;
}
```

- **Vue**: `import { Button } from '@monok-ui/sculpted-solid/vue/button';`
- **Angular**: `import { Button } from '@monok-ui/sculpted-solid/angular/button';` (`<mk-solid-button>`)
- **React Native**: wrap the app root in `Theme` from `@monok-ui/sculpted-solid/react-native` and import per-component subpaths (e.g. `@monok-ui/sculpted-solid/react-native/button`).
- **Per-component CSS**: `@monok-ui/sculpted-solid/styles/<component>.css` (or `@monok-ui/sculpted-solid/styles.css` for all).
- **Theme**: components work on the web without a provider and follow `prefers-color-scheme`; wrap a subtree in `Theme` (`mode`, `preset`, `messages`) to override.

## Build & check

```sh
pnpm --filter @monok-ui/sculpted-solid run build
pnpm --filter @monok-ui/sculpted-solid run typecheck
```
