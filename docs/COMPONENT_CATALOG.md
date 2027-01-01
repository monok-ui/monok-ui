# Component Catalog

Run `monok list`, `monok search <query>`, or `monok stats` for the live inventory generated from [`registry/index.json`](../registry/index.json) and [`registry/llms.txt`](../registry/llms.txt).

## Styles (`styles/*`)

| Style | Package | Prefix | Components | Platforms |
| --- | --- | --- | --- | --- |
| **Liquid Glass** | `@monok-ui/liquid-glass` | `glass` | 62 (`Accordion` .. `WheelPicker`) | React, Vue, Angular, React Native (`HoverCard` web-only) |
| **Sculpted Solid** | `@monok-ui/sculpted-solid` | `solid` | 62 (`Accordion` .. `WheelPicker`) | React, Vue, Angular, React Native (`HoverCard` web-only) |

`styles/nocturne` and `styles/editorial` are unfinished source material (no `package.json` or `manifest.json`) and are not indexed.

## Feature components (`components/*`)

| Component | Package | Platforms |
| --- | --- | --- |
| **GlowTile** | `@monok-ui/glow-tile` | React, Vue, Angular, React Native (`preview`) |
| **PlayerCard** | `@monok-ui/player-card` | React, Vue, Angular, React Native (`preview`) |
| **TrackList** | `@monok-ui/track-list` | React, Vue, Angular, React Native (`preview`) |
| **Waveform** | `@monok-ui/waveform` | React, Vue, Angular, React Native (`preview`) |

## Native services (`native/`)

- **`@monok/native-services`**: shared Swift/Kotlin `MonokNativeCore` modules bridged to React Native via `@monok-ui/rn-native`. Manifest: [`native/manifest.json`](../native/manifest.json).

## Out of scope

Charts / data visualization engines, rich-text (WYSIWYG) editors, whole pages, and templates.
