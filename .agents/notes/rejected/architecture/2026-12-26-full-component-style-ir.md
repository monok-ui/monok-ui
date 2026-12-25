# Agent Note: Full-Component Cross-Platform Style IR Compiler

Status: rejected — leaks structural, gesture, and mini-program styling differences once scaled beyond trivial primitives

## Problem

Monok UI targets Web frameworks (React, Vue, Angular, Svelte, Solid, WC), Mini-Programs (uni-app / WeChat / Alipay / Douyin), and React Native. Authoring and maintaining separate visual stylesheets for every framework multiplies maintenance cost and risks visual drift.

## Proposal

Author every component's layout, variants, states, shadows, and pseudo-interactions once in a TypeScript Style IR (`@monok-ui/style-compiler`), then compile that single object into:
1. Web `@layer` CSS (`[data-scope][data-part]` selectors);
2. Mini-Program WXSS;
3. React Native `StyleSheet` objects with automatic `containerStyle` / `textStyle` splitting (`splitNativeStyle`).

## Alternatives considered

### Why we chose Single-Source Token Compilation + Native Styling Engines instead (ADR-001)
Writing Design Tokens once and compiling them to `tokens.web.css`, `tokens.mp.wxss`, `tokens.rn.ts`, and `tokens.native.json` preserves 100% of theme/token consistency while letting each rendering engine author styles natively:
- **Engine A (Web + Mini-Programs)**: Real BEM `.css` files (full IDE completion, gradients, `::before` inset hairlines, `:focus-visible`) plus a lightweight PostCSS MP build pass (unwrapping `@layer`, mapping `:active` to `.mk-is-pressed` for `hover-class`, handling MP button resets, avoiding global `px → rpx` conversion).
- **Engine B (React Native)**: Idiomatic `StyleSheet` + Reanimated `useAnimatedStyle` + platform `boxShadow` / `borderCurve: 'continuous'` consuming `tokens.rn.ts`, with static layout defined once instead of duplicated across 6 theme permutations (the prototype IR generated 83 KB of JS for just 3 components).

### Why not keep full Style IR with `$web` / `$mp` / `$rn` escape hatches?
Once tested against flagship sculpted components (`Button` with vertical sheen + top rim light, `ListGroup` inset hairlines, `Slider` tactile groove, `Sheet` 120Hz pan gesture, `Select`), the differences are structural and behavioral rather than key-name mappings. Escape hatches quickly dominate 60–70% of each recipe, losing CSS/TS tooling ergonomics while failing to express RN multi-slot text styles or Reanimated worklets cleanly.
