# GlowTile

An icon button lit in its own color.

## Purpose

Highlights a small set of primary tools, modes, or launcher destinations where each action benefits from its own glowing color.

## Visual identity

- Square rounded-squircle panel (`border-radius: 29%`) with an opaque vertical surface gradient and a 1px lit rim.
- Colored radial light rising from the lower edge and upper corner, intensifying on hover and when pressed.
- No blur, no global provider, and no external style package.
- Supports `mode` (`light` | `dark`, following `prefers-color-scheme` by default), `tone` (`azure` | `amber` | `jade`, defaulting to `azure`), and custom `glow` colors.

## States

- Default, hover (rises slightly with stronger glow), active (pressed slightly inward), toggled (`aria-pressed="true"` with solid rim and full glow), disabled (`opacity: 0.45`), and keyboard focus-visible (two-color ring).
- Respects `prefers-reduced-motion` and `forced-colors: active`.

## Behavior

- Renders a native `<button>` on the web and `Pressable` with `accessibilityRole="button"` on React Native.
- Requires an accessible `label`.
- Accepts any icon passed by the app as children/slot content.
