# Nocturne specification

Nocturne is a collection for media: graphite panels, thin lit edges and colored light. This page says what it has to look like and which parts it has. The reasons for collections are in the [archived proposal](../../.agents/notes/archived/architecture/2026-12-28-collections-and-component-market.md).

## Origin

The look was inspired by an 18-second motion clip signed `jackluos`. We do not know its license. Colors and proportions were read from its frames. Its artwork, track names and signature are not used. Covers in our examples have to be our own.

## Rules

1. The page is near black. Panels are opaque gradients, lighter at the top. Nothing is blurred.
2. Every panel has a 1px edge that is brighter at the top.
3. White marks the main action and the current choice. In light mode it is near black.
4. Color is light, not paint. It glows from below, and gets stronger under the pointer. Danger and success are the only colored fills.
5. The halftone appears in one place per view, on the item that is lit.
6. Things that react to the pointer rise a little. With reduced motion they change without moving.
7. State never depends on color alone.

## Colors read from the clip

| Where | Value | Our token in dark mode |
| --- | --- | --- |
| Page | `#0C0B0E` | `canvas` `#0C0B0E` |
| Panel, top | `#323138` | `surface-top` `#2D2D33` |
| Panel, bottom | `#16161A` | `surface-bottom` `#17171B` |

The clip has no light mode. Ours is our own design.

`preset` sets the color of the light: `azure`, `amber` or `jade`.

## Parts

| Part | What it adds | State |
| --- | --- | --- |
| `Button` | Light inside the `ink` variant | Styled |
| `FloatingDock` | One halftone light that slides to the lit item | Styled |

The spectrum and the 24-column cards of the clip are left out. The first is decoration, the second is CSS Grid.

The collection is not complete. Fields, selection, overlays, navigation and feedback have no Nocturne style yet.

GlowTile, Waveform, PlayerCard and TrackList were made for this look. They are feature components of their own now, in `components/`, each with its own `SPEC.md`.
