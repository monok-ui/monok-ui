# PlayerCard

A responsive audio player card that adapts to the width of its container.

## Purpose

Displays the currently playing track with cover art, title, optional subtitle, elapsed/total time, embedded waveform seek bar, and play/pause/skip controls.

## Visual identity

- Opaque gradient panel with a 1px lit rim and floating shadow, zero blur.
- Three container-width layouts: overlay on the cover below 260px, stacked vertically from 260px to 479px, and side-by-side at 480px and wider.
- No global provider and no external style package; owns its own embedded waveform part.
- Supports `mode` (`light` | `dark`, following `prefers-color-scheme` by default) and `tone` (`azure` | `amber` | `jade`, defaulting to `azure`).

## States

- Playing/paused, compact/stacked/wide layouts, hover/active playback buttons, disabled seek when `duration <= 0`, and keyboard focus-visible rings.
- Respects `prefers-reduced-motion` and `forced-colors: active`.

## Behavior

- Plays no audio itself; the caller owns playback state and connects `onPlayingChange`, `onSeek`, `onPrevious`, and `onNext`.
- Web uses CSS container queries (`container-type: inline-size`); React Native measures container width with `onLayout`.
- Playback icons come from Lucide (`Play`, `Pause`, `SkipBack`, `SkipForward`).
- Built-in English labels live in `src/shared/labels.ts` and can be overridden with `labels` and `formatValueText`.
