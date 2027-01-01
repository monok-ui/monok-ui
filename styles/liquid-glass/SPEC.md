# Liquid Glass specification

What this Design Pack has to look and move like: Liquid Glass as in iOS 27. Lengths are points, which are CSS pixels. A spring is written as response in seconds and damping ratio.

None of these values has been checked by us against a device or the iOS 27 simulator yet. Until that is done, components in this pack stay `experimental`.

## Rules

1. Glass is for what floats above the content: buttons, bars, menus, popovers, dialogs, sheets and toasts.
2. Content is never glass. Cards, tables, lists, fields and text lie on plain surfaces and fills.
3. The thumb of a switch or slider is solid at rest. It turns into clear glass while held.
4. Glass has no color of its own. Only the most important action is tinted, by its background and not its label.
5. Glass does not lie on glass. A control inside a glass panel uses a fill.
6. Nested corners are concentric: the inner radius is the outer one minus the gap.
7. Text on glass has at least 4.5:1 contrast over any background.

## Material

Glass is described by its shorter side `s`. It changes from small (a button) to large (a menu) between 64 and 160.

| | Regular | Clear |
| --- | --- | --- |
| Bend at the edge | `min(s / 2, 60)` inward | `min(0.65 s, 60)` inward |
| Width of the bent band | `min(s / 4, 20)` | `min(0.36 s, 20)` |
| Blur | 5, softer towards the middle of large glass | 0.75 |
| Tone in light | luma to 0.52..1 (small) or 0.82..1 (large) | luma to 0.125..1.08 |
| Tone in dark | luma to 0.11..0.42 (small) or 0.10..0.24 (large) | the same as light |
| Chroma | 0.9 (small) or 0.4 (large) in light, 0.5 or 0.3 in dark | 1.06 |
| Shadow | 8 down, radius 4 to 24, opacity 0.012 to 0.12 in light and 0.18 in dark | none |

The bend is strongest at the edge and follows a quarter circle: `1 - sqrt((2 - t) t)`, where `t` goes from 0 at the edge to 1 at the end of the band.

The edge has a hairline from the left and right that darkens what is under it, and a highlight along the top and bottom that brightens it. The highlight is 1 wide with a soft glow of 8.

Clear glass is only for photos and video. Over bright content it needs 35% black behind it.

**Where we differ:** iOS lets more of the page's light and dark through: 0.40..1.03 in light, and 0.125..0.6 (small) or 0.35 (large) in dark. It then turns the text, or the whole glass, light or dark to match. CSS cannot see the page, so our glass keeps to the tones on which the text has 4.5:1. Its colors are weaker too (iOS: 1.2 in light, 1.3 in dark), because green looks much lighter than its luma. Large glass is blurred by 16 for the same reason.

## Motion

| What | Spring |
| --- | --- |
| Pressed glass grows by 16 (small) to 4 (large) | 0.26, 0.625 |
| It swings back | 0.40, 0.375 to 0.36, 0.60 |
| A thumb lifts into a lens | 0.27, 0.625 |
| A thumb goes down | 0.50, 0.70 |
| A selection glides to another place | 0.40, 0.85 |
| A menu or dialog opens, and closes | 0.35, 0.75 and 0.36, 0.90 |
| A sheet slides in | 0.50, 0.90 |

- Held glass lights up in 0.1 s and fades in 0.5 s.
- A label fades to 60% while pressed.
- A menu grows out of its button. Other popups are nearly full size at once, because people point at them or type while they open.
- With reduced motion, things only fade.

CSS cannot follow a finger. `enableGlassMotion()` from `./motion` does that part on the web:

- Pulled glass leans and stretches towards the finger, and lights up under it. A mouse gets half as much as a finger.
- A switch turns once its thumb is pulled 25. A selection is dragged from item to item and is let go over one.
- A slider pulled past an end gets longer, moves along and gets thinner, by at most 12.
- A menu grows out of its button's own shape and goes back into it.
- Past its limits, everything gives by `12 (1 - 1 / (0.55 d / 12 + 1))`.

**Where we differ:** pieces of glass that come close do not melt together, because `backdrop-filter` draws each on its own.

## Sizes

| Control | Touch | Mouse |
| --- | --- | --- |
| Button | 44 high, 16 at the sides | 36, 16 |
| Switch | 63 x 28, thumb 37 x 24, lens 58 x 38.33 | 54 x 24 |
| Slider | 34 high, track 6, thumb 37 x 24, lens 57.35 x 37.2 | thumb 32 x 21 |
| Segmented control | 40 high, inset 2 | 36 |
| Menu | 250 wide, rows 42, padding 10, text 17, radius 32 | 200, 34, 6, 15, 22 |
| Dialog | up to 400 wide, radius 32. An alert is up to 320 | the same |
| Navigation bar, toolbar | 44 high, icons 22, large title 34/41 | 36, 20, the same |
| Tab bar | 62 high, icons 28, labels 10 | 48, 22, 10 |
| Search field | 44 high, text 17 | 36, 15 |
| Swipe action | 50, 12 apart | the same |
| Wheel | rows 40, 216 high, 24 degrees a row | rows 36 |
| Message | radius 18, 7 x 13 inside, at most 70% wide | the same |
| List row | 52 high, card radius 26 | 48 |

## Type

Body 17/22, Callout 16/21, Subhead 15/20, Footnote 13/18, Caption 12/16. Headline is Body in semibold. Titles are 20/25, 22/28, 28/34 and 34/41. The font is the system's: Apple's own may not be shipped.

## Color

The colors are settled. New components use them as they are.

System blue `#0088FF` (dark `#0091FF`), green `#34C759` (`#30D158`), red `#FF383C` (`#FF4245`), orange `#FF8D28` (`#FF9230`).

**Where we differ:** white text on that blue has 3.5:1 contrast, so filled buttons use a deeper blue. The same holds for red and green behind white text.

## Settings to respect

- `prefers-reduced-transparency`: opaque surfaces with a border.
- `prefers-contrast: more`: opaque surfaces, darker borders and text.
- `prefers-reduced-motion`: no growth, no lean, no morph, no dragging of selections.
- `forced-colors`: system colors.
- No `backdrop-filter`: opaque surfaces.

Mini-programs only know reduced motion and a missing `backdrop-filter`.

## What each platform can do

| Platform | Refraction |
| --- | --- |
| Chromium | Real, of the live page |
| Safari and Firefox | Blur, tone, edge light and motion, without the bend |
| React Native | Blur, tone, edge light and motion, without the bend. Blur needs a library that the app chooses. Panels lie 92% (light) or 90% (dark) opaque over it, because the tone of the page cannot be mapped there |
| Mini-programs | Blur, tone, edge light and motion. A page cannot read what is behind an element |
