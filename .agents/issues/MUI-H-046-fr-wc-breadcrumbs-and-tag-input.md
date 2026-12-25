# MUI-H-046: WC Wave 28 Elements (`breadcrumbs`, `tag-input`)

- **Type**: `fr`
- **Status**: closed
- **Owner**: helium
- **Created**: 2026-12-26
- **Closed**: 2026-12-26
- **Commit**: pending-commit

## Summary
- Added 2 non-destructive Light DOM Web Components and `/register` entrypoints under `packages/wc/src/` (**36 total WC elements**):
  - `breadcrumbs.ts` / `breadcrumbs-register.ts` (`<mk-wc-breadcrumbs>`): non-destructive enhancer marking the last `[data-part="item"]` with `aria-current="page"`, stamping `aria-label="Breadcrumb"` on `<nav>` when absent (preserving hand-authored labels), collapsing middle items non-destructively via `hidden` when `max-items` is set, toggling `[data-part="ellipsis"]` visibility, and guarding `attributeChangedCallback` with `if (!this.isConnected) return;`.
  - `tag-input.ts` / `tag-input-register.ts` (`<mk-wc-tag-input>`): non-destructive enhancer keeping host-provided `<input>` and container intact with IME-safe `Enter`/`,` commit (`event.isComposing || event.keyCode === 229`), `Backspace` remove-last, paste delimiter splitting (`,`, `;`, `\r?\n`, custom `delimiter`), case-insensitive dedupe, `max-tags`, `removeTag()` (avoiding shadowing `Element.prototype.remove()`), `mk-change` CustomEvents with `{ tags }`, and disconnected `attributeChangedCallback` guard.
- Exported both modules, types, and `/register` subpaths in `packages/wc/src/index.ts` and `packages/wc/package.json` while preserving `"sideEffects": ["**/*register.js", "**/*.css"]`.
- Added 4 unit tests plus idempotent registration assertions in `packages/wc/src/wc.test.ts` (**47/47 passing tests**, meeting `>= 47`).

## Verification
- `pnpm --filter @monok-ui/wc run build` passed.
- `pnpm --filter @monok-ui/wc run test` passed (**47/47 tests**).
- `pnpm exec tsx scripts/verify-package-boundaries.ts` passed (**156 boundary target(s)**).
