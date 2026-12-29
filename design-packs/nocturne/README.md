# `@monok-ui/design-nocturne`

Nocturne is a collection for media: graphite panels, thin lit edges and colored light (MIT, experimental). The look and the parts are described in [SPEC.md](./SPEC.md).

It comes in two forms:

- **This package** styles the shared `Button` and `FloatingDock`.
- **`GlowTile`, `Waveform`, `PlayerCard` and `TrackList`** are copied into a React app with `monok add`. They need nothing but React and work next to other libraries. Their source is in [registry/sources/nocturne](../../registry/sources/nocturne/react-web/PlayerCard.tsx).

Building this package also writes the variables those components share. After a change to `tokens.json`, update the hashes in their manifests.

## This package

- **Scope**: `data-mk-design="nocturne"`, variables `--mk-nocturne-*`
- **Presets**: `azure` (default), `amber` and `jade`. They change only the color of the light. Each has a `dark` and a `light` mode
- **Panels**: opaque graphite gradient with a 1px edge, brighter at the top
- **Main action**: white in dark mode, near black in light mode
- **Color**: used as light, never as a large fill, except for danger and success

```tsx
import '@monok-ui/design-nocturne/index.css';

<MonokProvider design="nocturne" preset="azure" mode="dark">
  <Button>Play</Button>
</MonokProvider>
```

When you nest it inside another pack, load its stylesheet after the other one.

`FloatingDock` shows only the icon when an item has one. The label stays available to screen readers. In browsers with CSS anchor positioning the light slides to the hovered or current item. Elsewhere it stays on the current item and switches without motion.
