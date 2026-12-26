# MUI-H-168: Edge Audit for `wc/input-group`, `mp/button-group`, & Read-Only `core/http-header`

- **Status:** closed
- **Commit:** pending-commit
- **Type:** bug
- **Owner:** helium-wave54
- **Created:** 2026-12-26

## Fixes Applied (Disjoint Ownership)
- `packages/wc/src/input-group.ts`:
  - Guarded `handleClick` with `!this.clearable` so clicks on `[data-part="clear"]` do not clear when `clearable="false"`.
  - Tracked `autoInputDisabled` / `autoInputReadOnly` so host-authored native `disabled` / `readonly` flags on child `<input>` are preserved when `<mk-wc-input-group>` itself is not disabled/readonly.
- `packages/mp/src/button-group.ts`:
  - Guarded `reset()` in controlled mode (`controlledActiveIndex !== undefined`) to return `false` without mutating internal state or emitting a phantom snapshot with unchanged `activeIndex`.

## Read-Only Upstream Findings (`packages/core/src/machines/http-header.ts`)
Compared against MUI-H-162 fixes (NOT edited per ownership boundary):
1. `%ZZ` malformed percent-encoding: **OK** (`decodeURIComponent` catch returns `null`, lines 42-46).
2. Empty `filename*=UTF-8''` fallback: **GAP** (line 39 regex uses `+` and line 41 checks `extMatch[1]`, so `attachment; filename*=UTF-8''; filename="fallback.pdf"` falls through and returns `"fallback.pdf"` instead of `null`).
3. Decoded CRLF / null control chars: **GAP** (lines 41-47 do not re-validate `rawName` with `isValidHttpHeaderValue(rawName)` after `decodeURIComponent`, so `filename*=UTF-8''a%0d%0ab.txt` passes through).
4. Directive-list `no-store`: **OK** (lines 23-24 split by `,`, trim, lowercase, and check `parts.includes('no-store')`).
