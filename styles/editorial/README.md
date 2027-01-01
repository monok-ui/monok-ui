> Unfinished source material, not a package (no `package.json` or `manifest.json`).

# Editorial

Zero-blur editorial ink and serif look: `tokens.json` and 57 stylesheets in `src/styles/`. Not in the registry and skipped by the gates.

The stylesheets still use the old selectors (`[data-mk-design="editorial"] [data-scope][data-part]`). Many style components that no longer exist.

- **Presets & modes**: `ink` (default) in `light` and `dark`
- **Token prefix**: `--mk-editorial-*`
- **Surface philosophy**: zero `backdrop-filter`, zero corner radii (`0px`), crisp hairlines, flat elevation, serif display typography
