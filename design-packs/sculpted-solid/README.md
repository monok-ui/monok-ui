# @monok-ui/design-sculpted-solid

Default zero-blur design pack for Monok UI using scoped `--mk-solid-*` CSS variables, mini-program WXSS, and React Native token exports.

Presets are `crisp` (default), `matte`, and `warm`, each with `light` and `dark` modes. The styles for the twelve components on the docs site are shipped separately as `@monok-ui/design-sculpted-solid/core.css` and are tested on real browsers. Everything else in this package is experimental.

## Install

```sh
pnpm add @monok-ui/design-sculpted-solid
```

## Example

```ts
import '@monok-ui/design-sculpted-solid/core.css';
```

```html
<section data-mk-design="solid" data-mk-preset="crisp" data-mk-mode="light">
  <button type="button" data-scope="button" data-part="root">Save changes</button>
</section>
```

For React Native or TypeScript token access, import from `@monok-ui/design-sculpted-solid/rn`. For mini-programs, use `@monok-ui/design-sculpted-solid/mp/core.wxss` or `@monok-ui/design-sculpted-solid/mp/index.wxss`.

## Design rules

- Build depth from solid tonal layers, without blur.
- Use inset hairlines, and avoid boxes nested inside boxes.
- Give raised surfaces a subtle vertical sheen and a highlight along the top rim.
- Put text on `actionBackground`, not on the decorative `accent`.

## Documentation

Full guides and component docs: https://monok-ui.github.io

## License

MIT
