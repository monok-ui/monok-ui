# `@monok-ui/design-liquid-glass`

The Liquid Glass Design Pack for Monok UI: iOS 27's glass for React, Vue, Angular, plain HTML, React Native and uni-app (`0.3.0`, MIT).

What it has to look and move like is in [SPEC.md](./SPEC.md). The pack is `experimental` until it has been compared with a device.

## Use

As a set, for every listed component:

```ts
import '@monok-ui/design-liquid-glass/core.css';
```

```tsx
<MonokProvider design="glass" mode="system">…</MonokProvider>
```

As single components, with the tokens and the glass they share:

```ts
import '@monok-ui/design-liquid-glass/tokens.css';
import '@monok-ui/design-liquid-glass/material.css';
import '@monok-ui/design-liquid-glass/switch.css';
```

Some components are made of others and need their stylesheets too:

- every form control, including Checkbox and Switch: `field.css`
- Combobox: `input.css` and `select.css`
- ContextMenu: `menu.css`
- CommandPalette: `dialog.css`
- menus and command palettes: `field.css`

Keep `tokens.css` first and `material.css` second. The later files build on them.

Without a framework, put the scope on any element. Presets are `frost` (default) and `obsidian`, which has no blue. Modes are `light` and `dark`.

```html
<section data-mk-design="glass" data-mk-preset="frost" data-mk-mode="light">…</section>
```

### Motion that follows the finger

```ts
import { enableGlassMotion } from '@monok-ui/design-liquid-glass/motion';

enableGlassMotion(); // once, in the browser
```

It works with every framework, because it listens to the page. Without it everything still works, with the motion of the stylesheets. It returns a function that turns it off. To make your own glass give under a finger, put `data-mk-press` on it.

### React Native

```tsx
import { liquidGlass } from '@monok-ui/design-liquid-glass/rn';

// Outside the component, so that it stays the same object.
const glass = liquidGlass();

<MonokNativeProvider design={glass} mode="light">…</MonokNativeProvider>
```

Panels are opaque, because React Native has no blur of its own. With a blur library they become glass, for example `expo-blur` 55 or later. The pack draws its own tone over the blur, so iOS and Android look the same:

```tsx
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { BlurTargetView, BlurView } from 'expo-blur';

// On Android, expo-blur 58 forgets the intensity when it finds its target. Changing it afterwards helps.
function Blur({ target, mode }) {
  const [intensity, setIntensity] = useState(99);
  useEffect(() => {
    const timer = setTimeout(() => setIntensity(100), 0);
    return () => clearTimeout(timer);
  }, []);
  return (
    <BlurView
      blurTarget={target}
      blurMethod="dimezisBlurView"
      blurReductionFactor={2}
      intensity={intensity}
      tint={mode}
      style={StyleSheet.absoluteFill}
    />
  );
}

const glass = liquidGlass({ BlurTarget: BlurTargetView, renderBlur: (props) => <Blur {...props} /> });
```

Choose the design once. Changing to one with a `BlurTarget` while the app runs mounts the app again.

It needs React Native 0.76 or later with the New Architecture, for `boxShadow`.

### uni-app

```css
@import '@monok-ui/design-liquid-glass/mp/core.wxss';
```

```vue
<mk-provider design="glass" mode="light">…</mk-provider>
```

Glass needs something behind it. On a plain page it looks white or black, as on a device.

## Files

| File | What it has |
| :--- | :--- |
| `core.css` | Tokens and the 38 stylesheets of the listed components |
| `index.css` | `core.css` and 49 stylesheets for components that are not listed yet |
| `motion` | `enableGlassMotion()` |
| `rn` | `liquidGlass()` for React Native |
| `mp/core.wxss` | The twelve uni-app components that follow `mk-provider`, such as `mk-button` and `mk-select` |
| `tokens.css`, `tokens.json` | Tokens for the web, and for everything else |
| `material.css` | The glass, the way popups open, and the system settings |
| `<component>.css` | One component |

`sheet.css` is `dialog.css`, because these components share their markup. The same file styles the alert dialog of React, Vue and Angular. `alert-dialog.css` is for the Web Component.

## Fallbacks

- Browsers other than Chromium blur and tone what is behind the glass, but do not bend it.
- Without `backdrop-filter`, with reduced transparency and with more contrast, glass is opaque.
- Right to left follows the nearest `dir="rtl"` or `dir="ltr"`. `dir="auto"` counts as left to right.
- With reduced motion, things only fade. With forced colors, edges are borders in system colors.

## Build

```sh
pnpm --filter @monok-ui/design-liquid-glass run build
```

The sources are `tokens.json` and `src/styles`. `scripts/lens.ts` writes the refraction.

## License

MIT
