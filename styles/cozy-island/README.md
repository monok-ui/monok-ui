# `@monok-ui/cozy-island`

Cozy Island style for Monok UI (`prefix: island`, MIT, 52 components) for **React**: warm paper colors, round shapes and playful motion. It is a port of [animal-island-ui](https://github.com/guokaigdg/animal-island-ui) by guokaigdg, see [LICENSE-THIRD-PARTY](./LICENSE-THIRD-PARTY). Look and behavior are in [SPEC.md](./SPEC.md).

## Install

```sh
pnpm add @monok-ui/cozy-island
```

## Usage

```tsx
import { Button } from '@monok-ui/cozy-island/react/button';
import '@monok-ui/cozy-island/styles.css';

export function SaveButton() {
  return <Button type="primary" onClick={() => console.log('saved')}>Save</Button>;
}
```

- **Styles**: import `styles.css` once. The parts under `styles/*.css` need `styles/tokens.css` before them.
- **Font**: the style asks for Nunito, and for Noto Sans SC in Chinese text. Neither is part of the package. Load them yourself, for example from Fontsource. Without them, the font of the system is used.
- **Light and dark**: the nearest `data-theme="light"` or `data-theme="dark"` decides. Without one, the system does. No provider is needed.
- **`ThemeProvider`** is there when you want to switch and remember the theme, change colors with `tokens`, or replace text for a whole part of the page. `ThemeScript` sets the theme before the first paint.
- **Theme variables** (`--mk-island-*`) are set on the outermost `.mk-island`. Put that class on your `<body>` to change them in one place.
- **Text**: `messages` on a component or on `ThemeProvider` replaces the built-in English text.

## AI chat

`Conversation`, `Message`, `Markdown`, `Reasoning`, `ToolCall`, `Sources`, `MessageActions`, `Suggestions` and `Composer` take plain props and know no model SDK.

```tsx
<Conversation busy={busy} footer={<Composer busy={busy} onSend={({ text }) => ask(text)} onStop={stop} />}>
  <Message from="user">{question}</Message>
  <Message from="assistant" pending={!answer}>{answer && <Markdown text={answer} streaming={busy} />}</Message>
</Conversation>
```

Pass the whole text so far to `Markdown`, not the last piece. `Conversation` fills the height it is given.

## Build & check

```sh
pnpm --filter @monok-ui/cozy-island run build
pnpm --filter @monok-ui/cozy-island run typecheck
pnpm --filter @monok-ui/conformance exec vitest run --project cozy-island
```
