# MUI-H-174: Edge Audit for `wc/http-cache-badge`, `mp/mime-type`, & Read-Only `core/etag`

- **Status:** closed
- **Commit:** pending-commit
- **Type:** bug
- **Owner:** helium-wave55
- **Created:** 2026-12-26

## Fixes Applied (Disjoint Ownership)
- `packages/wc/src/http-cache-badge.ts`:
  - Added `(?:^|;)\s*` parameter-boundary anchor before `filename*=` and `filename=` regexes in `parseMonokContentDispositionFilename` so lookalike parameters like `x-filename="evil.txt"` or `x-filename*=UTF-8''evil.txt` are not misread as `filename`.
- `packages/mp/src/mime-type.ts`:
  - Guarded `charset` parsing against C0 control chars, `\r`, `\n`, `\0`, and `\x7f` (previously `text/plain; charset="utf-8\r\nX-Inject: 1"` returned the injected string).
  - Stripped `;...` parameters in `matchesMpMimePattern` before checking `p.endsWith('/*')` so parameterized wildcard accept patterns like `image/*; q=0.8` match properly.
  - Added legacy executable JS MIME essences `text/ecmascript` and `application/ecmascript` to `UNSAFE_INLINE_ESSENCES`.

## Read-Only Upstream Findings (`packages/core/src/machines/etag.ts`)
Inspected read-only (NOT edited per ownership boundary):
1. **Quoted-string commas in `If-None-Match` (`GAP`)**: line 41 uses `h.split(',')`, so `matchesIfNoneMatch('"a,b", "c"', '"a,b"')` splits inside the quoted opaque tag into `'"a'` and `'b"'` and falsely returns `false`. RFC 9110 §8.8.3 permits `,` (`0x2C`) inside `etagc`.
2. **Whitespace around `W/` (`OK`)**: lines 15-19 require case-sensitive `W/` immediately followed by `"`, rejecting `w/"a"`, `W/ "a"`, and `W /"a"` per RFC 9110 §8.8.3.
3. **Control chars / `obs-text` (`OK` for C0/SP/DEL, minor `GAP` for `>0xFF`)**: line 23 rejects `0x22` (`"`), `0x5c` (`\`), `< 0x21` (C0 + SP), and `0x7f` (DEL), but does not reject code points `> 0xFF` outside RFC 9110 byte range.
4. **Runtime `typeof` guard (`minor GAP`)**: unlike `packages/mp/src/etag.ts`, `parseETag` / `matchesIfNoneMatch` do not guard non-string runtime inputs.
5. **Wildcard `*` with invalid `currentETag` (`minor GAP`)**: lines 37-38 return `true` for `h === '*'` without verifying `parseETag(currentETag) !== null`.
6. **Weak comparison (`OK`)**: `matchesETagWeak` compares `opaqueTag` ignoring `isWeak` per RFC 9110 §8.8.3.2.
