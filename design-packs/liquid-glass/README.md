# `@monok-ui/design-liquid-glass`

The Liquid Glass Design Pack for Monok UI: iOS 27's glass for React, Vue, Angular and plain HTML (`0.3.0`, MIT). It is CSS only.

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

Glass needs something behind it. On a plain page it looks white or black, as on a device.

## Files

| File | What it has |
| :--- | :--- |
| `core.css` | Tokens and the 38 stylesheets of the listed components |
| `index.css` | `core.css` and 49 stylesheets for components that are not listed yet |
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
