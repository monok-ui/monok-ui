# Cozy Island specification

A port of [animal-island-ui](https://github.com/guokaigdg/animal-island-ui), commit `fda5ce5dda04416ae7e63873c50610dcc571d898` (v4.2.0). Look, motion and behavior are those of the original, except for what is listed under "Where we differ". To take over a later fix, compare with that commit.

## Look

- Warm paper: cream surfaces, brown text, and turquoise for what is chosen or linked. Selections in lists and dates are yellow.
- Round shapes. Buttons and fields are pills, cards have a radius of 20, and dialogs can have a hand-cut outline (`variant="blob"`).
- The primary button stands on a solid edge 5 px high and sinks when pressed.
- Twelve colors, shared by Card, Tag, Badge, Title and Image.
- The colors are the original ones, text included.

## Sizes

| Part | Size |
| --- | --- |
| Button | 32, 45 and 48 high |
| Input | 32, 40 and 48 high |
| Switch | 28 high, small 20 |
| Notification | 384 wide, radius 18 |
| Drawer | 378 wide or 300 high, radius 20 |
| Calendar | Everything scales with its width. 750 is the base |

## Motion

| What | Time |
| --- | --- |
| Buttons, fields, switches | 250 ms, `cubic-bezier(0.4, 0, 0.2, 1)` |
| A dialog opens | 300 ms |
| A drawer slides, and the page behind it moves back | 360 ms, `cubic-bezier(0.2, 0, 0.2, 1)` |
| A notification comes and goes | 250 ms |
| Text of a dialog is typed | 80 ms for each character. Turn it off with `typewriter={false}` |

With `prefers-reduced-motion`, the larger movements stop: dialogs, drawers, notifications, carousel, countdown, count-up, loading and waves.

## AI chat

Not part of animal-island-ui. Designed here, with the behavior of [prompt-kit](https://github.com/ibelick/prompt-kit), commit `5a9496635cc0e1bf7679fe2a9e35d9b36b99c08a`.

- An answer is a sheet of letter paper, a question a yellow note. The corner that points at the writer is the small one.
- The composer is a pad of paper on a solid edge. Its button sinks when pressed, and turns red while it stops an answer.
- Reasoning is scrap paper with a dashed edge, a tool call a luggage ticket with a band in the color of its state. The state is always a word as well.
- Sources are yellow stickers. Pictures in an answer are links unless `images` is set.
- Text is 15 px and at most 760 px wide (`--mk-island-conversation-width`).

## Where we differ

| animal-island-ui | Here | Why |
| --- | --- | --- |
| 44 components | 43 of them, and 9 for AI chat. Chart is left out | Monok UI has no charts |
| Brings Nunito and Noto Sans SC | Asks for them by name only | They are not MIT |
| Colorful icons drawn for it | Lucide, in one color | Rule for every work |
| Chinese text | English, replaceable through `messages` | Rule for every work |
| Variables on `:root`, a reset for every element | On the outermost `.mk-island`, and a reset inside it only | Works must not style the page |
| Light until told otherwise, `data-animal-theme` | Follows the system, `data-theme` | Same as the other styles |
| Each popup handles Escape, focus and scrolling | The shared `OverlayManager` does | Popups of several works can lie over each other |
| Fixed `z-index` up to 2000 | One layer for all popups. The last one opened is on top | Follows from the above |
| `variant="game"` on Time, `variant="island"` on Tooltip, and the cut shape of Modal | `stacked` and `blob` | Names keep a distance from games |
| Laid out from the left | Follows the text direction. Clocks, counted numbers and code always run from the left | Right-to-left layout |
| Tab could stop on a hidden button of a dialog | It does not | Fixed in `@monok-ui/dom` |
| A dialog hidden by Suspense kept the page locked | It lets go | Fixed here |
| In a page from the server, an Image could stay invisible | It notices a picture that loaded before React started | Fixed here |
| Long text in an Avatar was cut off | It shrinks to fit, as the original meant it to | Fixed here |
| A folded answer of Collapse could be reached with Tab | It cannot | Fixed here |
| Checkbox and Radio had no name for the group | `aria-label` and `aria-labelledby` | Added here |
| `dependencies` on a form item, which did nothing | Left out | |
