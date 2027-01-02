# Liquid Glass specification

A port of [Glisse](https://github.com/0kzh/glisse), commit `f892d1a5e4c8db9450472cf3b0c45573a2686f0c` (after 1.0.4). Look, motion and behavior are those of Glisse, except for what is listed under "Where we differ". To take over a later fix, compare with that commit.

## Material

- Glass bends what is behind it at its rim, frosts it, and has a lit edge. Plain glass blurs by 2, `regular` by 16, `clear` by 0.5.
- Content marked `data-mk-glass-backdrop` bends in every browser. Over anything else only Chromium bends the live page. Glass larger than 80,000 square pixels only frosts.
- The bending is a `filter` on the marked content and replaces one of its own. Put your own filter on an element inside it.
- Glass on glass is a faint layer on the glass under it, without a blur of its own.
- The thumb of a switch or slider is white at rest and lifts into a clear lens while held. So does the selection of a tab bar or segmented control.

## Sizes

| Part | Size |
| --- | --- |
| Controls | `sm` 28, `md` 32, `lg` 40. By default 40, and 32 for a stepper and a segmented control |
| Switch | 62 x 26 |
| Slider | 40 high, track 6 |
| Menu | 200 wide, rows 32, radius 20 |
| Dialog, Modal, Sheet | 300, 520 and 580 wide, radius 26, 16 and 36 |
| Sidebar | 240 wide, 50 with icons only. Below 768 of its own container it lies over the content |

## Motion

Springs are written as stiffness and damping.

| What | Spring |
| --- | --- |
| Press with a mouse grows by 6, with a finger by 15 | 417.6, 29.2 and 515, 27.3 |
| A thumb lifts | 2000, 80 |
| A menu opens, and closes | 600, 46 and 121, 15.4 |
| A combobox list | 1296, 72 |
| A dialog opens, and closes | 520, 42 and 900, 60 |
| A sheet settles, and is let go of | 380, 39 and 380, 31 |

First openings and first lifts are drawn once while the page is idle, unseen, so that the first real one does not stutter.

## Color

The colors are the original ones of Glisse, text included. To change them, set `--mk-glass-fill` and `--mk-glass-destructive`.

## Settings to respect

- `prefers-reduced-transparency`, `prefers-contrast: more` and browsers without `backdrop-filter`: solid surfaces. More contrast adds an outline.
- `prefers-reduced-motion`: springs jump to their end.
- `forced-colors`: system colors for what tells a state.

## AI chat, Disclosure and Tooltip

Not part of Glisse. Designed here, the chat with the behavior of [prompt-kit](https://github.com/ibelick/prompt-kit), commit `5a9496635cc0e1bf7679fe2a9e35d9b36b99c08a`.

- Only what floats is glass: the composer, its buttons, the button to the end and a tooltip. Text, code and tool calls lie on the page or on paper (`--mk-glass-paper`), so they stay readable over anything.
- The conversation passes behind the composer and softens there, as under a toolbar.
- An answer is plain text across the page, a question a grey bubble.
- Text is 15 px and at most 760 px wide (`--mk-glass-conversation-width`).
- The colors of code are `--mk-glass-code-*`.

## Where we differ

| Glisse | Here | Why |
| --- | --- | --- |
| Inserts its stylesheet on import | The app imports `styles.css` | Rule for every work |
| Variables on `:root` | On the outermost `.mk-glass` | Works must not style the page |
| Hand-drawn icons | Lucide | Rule for every work |
| `showModal()` | The dialog is rendered at the end of `<body>` and held by the shared `OverlayManager` | A browser makes everything outside a native modal dialog inert, so a popup of another work opened from it could not be used |
| A dialog inherits from the place it is written in | It inherits from `<body>`, except for `data-theme` and the text direction. Set the font on `<body>` | Follows from the above |
| The closed `<dialog>` stays in the page | It is there only while it is open, or drawn ahead | Follows from the above |
| Tabs, segments and switch run from the left | They follow the text direction | Right-to-left layout |
| Fixed English text | Props | Rule for every work |
