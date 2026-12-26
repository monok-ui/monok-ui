# MUI-H-101: `@monok-ui/wc` 56 -> 58 Light DOM Web Components (`segment-group` & `json-tree`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added non-destructive Light DOM Web Components `<mk-wc-segment-group>` (`packages/wc/src/segment-group.ts`, `segment-group-register.ts`) and `<mk-wc-json-tree>` (`packages/wc/src/json-tree.ts`, `json-tree-register.ts`), exported both with `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`, and added 8 unit tests in `packages/wc/src/wc.test.ts` (123 total).

## Key Behaviors
- `<mk-wc-segment-group>`: non-destructive WAI-ARIA radiogroup enhancer for `[data-part="item"]` (`data-value`, optional `disabled`/`aria-disabled`); attrs `value`, `orientation="horizontal|vertical"`, `dir="ltr|rtl"`, `disabled`; RTL-mirrored Arrow keys, `Home`/`End`, disabled skipping, `aria-checked`, `data-state="checked|unchecked"`, roving `tabindex`, emits `mk-value-change` `{ value }`, guards disconnected `attributeChangedCallback`.
- `<mk-wc-json-tree>`: non-destructive expandable tree enhancer for `[data-part="node"]` (`data-path`, `data-parent`, optional `data-expandable`); exposes `toggle(path)`, `expandAll()`, `collapseAll()`, syncs `aria-expanded` & `hidden` without deleting DOM nodes, handles cyclic `data-parent` graphs safely, emits `mk-expanded-change` `{ expandedPaths }`, guards disconnected `attributeChangedCallback`.
