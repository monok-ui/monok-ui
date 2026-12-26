# MUI-H-158: Web Components Wave 53 (`input-group`, `spinner` — 80 Elements)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave53
- **Created:** 2026-12-26

## Scope
Add 2 non-destructive Light DOM Web Components to `packages/wc/` (`78 -> 80` elements milestone), each with `/register` side-effect subpath exports in `packages/wc/package.json` and re-exported from `packages/wc/src/index.ts`:
- `input-group` (`<mk-wc-input-group>`): enhances child `<input>` and `[data-part="clear"]` without moving/deleting framework-owned children; tracks `data-focused`, `data-filled`, `data-disabled`, `data-invalid`, clear action button, and disconnected cleanup.
- `spinner` (`<mk-wc-spinner>`): delayed loading indicator honoring `delay-ms`, `loading`, and `label` attributes with cancellable timer, `role="status"` / `aria-live="polite"` only when visible, and disconnected timer cleanup.

Add comprehensive unit tests in `packages/wc/src/wc.test.ts`.
