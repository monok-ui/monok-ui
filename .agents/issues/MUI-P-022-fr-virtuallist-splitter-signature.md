# MUI-P-022: Add VirtualList, Splitter (Resizable) & Signature SVG path contracts + React wrappers

- **Type**: fr
- **Status**: closed
- **Owner**: parent
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Problem / Motivation

Continuing our OSS benchmark (`docs/COMPONENT_CATALOG.md` SaaS backlog, `HeroUI Resizable`, `Vant 4 Signature`):
- **`virtual-list.ts`**: Pure zero-DOM fixed-height viewport windowing calculation (`computeVirtualWindow`) for high-throughput lists on Web, RN, and mini-programs.
- **`splitter.ts`**: Pure zero-DOM split-pane ratio clamping & keyboard step math (`clampSplitRatio`, `stepSplitRatio`) for resizable SaaS sidebars and inspectors.
- **`signature.ts`**: Pure zero-DOM pointer stroke smoothing & SVG `d` path builder (`strokesToSvgPath`) with safe empty/single-point handling.

## Plan / Scope

- Add 3 modules under `packages/core/src/machines/` + export in `core/src/index.ts` and `core/package.json`.
- Add `packages/react/src/wave6.tsx` (`VirtualList`, `SplitPane`, `SignaturePad`) + export in `react/src/index.ts` & `react/package.json`.
- Add 3 MIT manifests under `registry/manifests/` (total **68** manifests!).
- Add unit + render tests in `packages/conformance/src/goal-w6-conformance.test.ts`.
