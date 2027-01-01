# TrackList

A selectable list of tracks with cover artwork, duration, and a moving equalizer mark on the active row.

## Purpose

Lets listeners browse and toggle tracks in an album, playlist, or playback queue.

## Visual identity

- Stacked rounded-row panels with opaque vertical gradients and 1px lit edges.
- Subtle radial glow from the bottom center on hover and on the current row.
- No blur, no global provider, and no external style package.
- Supports `mode` (`light` | `dark`, following `prefers-color-scheme` by default) and `tone` (`azure` | `amber` | `jade`, defaulting to `azure`).

## States

- Idle row, hovered row (stronger glow), current row (`aria-current="true"` with accent bars mark), current playing row (animated bars), and keyboard focus-visible (two-color ring).
- Respects `prefers-reduced-motion` and `forced-colors: active`.

## Behavior

- Renders a semantic list of buttons on the web, and accessible pressable rows on React Native.
- Prepends visually hidden "Play" or "Pause" text to each row so screen readers announce the action.
- Uses Lucide `Play` for inactive rows and a five-bar SVG graphic (`monok-graphic`) for the current track.
- Emits the pressed track id via `onTrackPress` / `trackPress`; playback state stays owned by the caller.
