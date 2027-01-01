# Waveform

An audio seek bar drawn as vertical bars representing the track's peaks.

## Purpose

Lets listeners scrub to any position in music, podcasts, or voice recordings without decoding audio inside the component.

## Visual identity

- Two layered SVG bar paths: muted unplayed bars underneath and accent-colored played bars clipped to the current progress.
- Transparent background, designed to sit on a panel or page matching its `mode`.
- Supports `mode` (`light` | `dark`, following `prefers-color-scheme` by default) and `tone` (`azure` | `amber` | `jade`, defaulting to `azure`).

## States

- Idle, dragging/seeking, disabled (`duration <= 0` or `disabled`), and keyboard focus-visible (two-color ring hidden after pointer press).
- Respects `forced-colors: active` using `GrayText` and `Highlight`.

## Behavior

- Always runs left to right (`dir="ltr"`), including inside right-to-left layouts.
- Web uses a native `<input type="range">` under the bars for keyboard (`Arrow`, `PageUp`/`PageDown`, `Home`/`End`) and screen reader support, with `aria-valuetext` formatted as time.
- Horizontal touch drags seek; vertical or steeper diagonal swipes scroll the page; cancelled touches restore the starting position.
- React Native exposes `accessibilityRole="adjustable"` with `increment` and `decrement` actions and responds to tap and horizontal drag gestures.
