> Unfinished source material, not a package (no `package.json` or `manifest.json`).

# `@monok-ui/design-nocturne`

Nocturne is a dark, zero-blur Design Pack for Monok UI: graphite panels, thin lit edges, and colored light (MIT, experimental). The look and parts are described in [SPEC.md](./SPEC.md).

It styles shared Monok components—including `Button`, `FloatingDock`, `PlayerCard`, `Waveform`, `TrackList`, and `GlowTile`—through `[data-mk-design="nocturne"]` and `--mk-nocturne-*` tokens. All components are imported from standard framework packages (`@monok-ui/react`, `@monok-ui/vue`, `@monok-ui/angular`) with no source copying.

## Design Pack Details

- **Scope**: `data-mk-design="nocturne"`, variables `--mk-nocturne-*`
- **Presets**: `azure` (default), `amber` and `jade`. They change only the color of the light. Each has a `dark` and a `light` mode
- **Panels**: opaque graphite gradient with a 1px edge, brighter at the top
- **Main action**: white in dark mode, near black in light mode
- **Color**: used as light, never as a large fill, except for danger and success

```tsx
import { Button, MonokProvider, PlayerCard } from '@monok-ui/react';
import '@monok-ui/design-nocturne/index.css';

<MonokProvider design="nocturne" preset="amber" mode="dark">
  <Button>Play</Button>
</MonokProvider>
```

When you nest it inside another pack, load its stylesheet after the other one.

`FloatingDock` shows only the icon when an item has one. The label stays available to screen readers. In browsers with CSS anchor positioning the light slides to the hovered or current item. Elsewhere it stays on the current item and switches without motion.
