# MUI-P-024: Add TreeView, Carousel, Cascader & Tour zero-DOM state machines

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Wave 7 benchmark across **NumberFlow**, **Kibo UI**, **Origin UI (coss ui)**, **Ant Design**, **Ark UI**, and **TDesign Mobile** highlighted 4 complex interaction state machines still missing from `@monok-ui/core`:
- `@monok/tree-view@1`: Expand/collapse, visible flattening, ArrowUp/Down/Left/Right/Home/End keyboard traversal, selection.
- `@monok/carousel@1`: Loop wrap, swipe threshold resolver, `next`/`prev`/`goTo`, play/pause toggle.
- `@monok/cascader@1`: Multi-level path selection & option column projection (Chinese address / category / taxonomy pickers).
- `@monok/tour@1`: Guided onboarding spotlight step progression (`next`, `prev`, `goTo`, `skip`, `complete`).
