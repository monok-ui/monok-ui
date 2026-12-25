# MUI-H-016: Expand marketplace catalog with interactive Wave 4-8 showcase

- **Type**: fr
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

`examples/marketplace-catalog.html` showcased Waves 1–3 components and the AI suite, but lacked live interactive demos for the Wave 4–8 additions styled by `design-packs/sculpted-solid/dist/index.css`.

## Plan / Scope

- Add a **Wave 4–8 Showcase** section (`#wave4-8-showcase`) inside `examples/marketplace-catalog.html` using strictly `--mk-solid-*` tokens and zero `backdrop-filter`.
- Render interactive live demos for `CountDown` (start/pause/reset), `Price` (currency switcher), `NoticeBar` (dismissible with restore), `Result` (status toggle), `AvatarGroup` (stacked monograms + overflow badge), `CopyButton` (idle -> copied morph with safe clipboard fallback), `PasswordInput` (show/hide toggle), `Timeline`, `Descriptions`, `CodeBlock` (with copy button), `NumberFlow` (reduced-motion-aware tabular animation), and `Carousel` (prev/next/dot tabs with ArrowLeft/ArrowRight roving keys).

## Verification

- Referenced in `website/index.html` Live Galleries bar and verified on disk by `node website/smoke-check.mjs` (`Smoke check passed (139 checks).`).
- Reuses compiled `design-packs/sculpted-solid/dist/index.css` selectors for `countdown`, `price`, `notice-bar`, `result`, `avatar-group`, `timeline`, `descriptions`, `code-block`, `number-flow`, `carousel`, `button`, and `input`.
