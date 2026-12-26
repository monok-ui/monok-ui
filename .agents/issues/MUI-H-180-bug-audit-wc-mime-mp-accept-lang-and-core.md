# MUI-H-180: Edge Audit for `wc/mime-type-badge`, `mp/accept-language`, & Read-Only `core`

- **Status:** closed
- **Commit:** pending-commit
- **Type:** bug
- **Owner:** helium-wave56
- **Created:** 2026-12-26

## Fixes Applied (Disjoint Ownership)
- `packages/wc/src/mime-type-badge.ts`:
  - Added quote-aware `;` parameter splitting (`splitMimeSegments`) so quoted parameter values like `title="a;charset=evil"` cannot inject a fake `charset`.
  - Disallowed whitespace around `/` in the media-type essence (e.g. `text / html` now returns `null`) per RFC 9110 §8.3.1.
  - Made `charset` parameter extraction first-wins so duplicate `charset=` params cannot silently overwrite the first value.
- `packages/mp/src/accept-language.ts`:
  - Rejected duplicate `q=` parameters on a single language range (RFC 9110 §12.4.2).
  - Checked all ancestor prefixes (e.g. `zh-hant` and `zh` for `zh-hant-tw`) against `excluded` unless a more-specific accepted range matches (prevents `*, zh-Hant;q=0` from matching `zh-Hant-TW` via `*`).
  - Broke equal quality + specificity ties using header order instead of `supported` array order.

## Read-Only Upstream Findings (`packages/core`, NOT edited)
1. **`packages/core/src/machines/accept-language.ts`**:
   - **Ancestor-prefix `q=0` gap (`GAP`)**: line 86 computes only `baseTag = candLower.split('-')[0]`, so `*, zh-Hant;q=0` fails to exclude `zh-Hant-TW` and falsely matches `*`.
   - **Duplicate `q=` params (`minor GAP`)**: lines 39-44 silently overwrite `quality` when a range has two `q=` params (e.g. `fr;q=0.9;q=0.1`).
   - **Tie-breaking order (`minor GAP`)**: lines 79-97 iterate `supported` order rather than `ranges` header order when quality and specificity tie.
   - **Duplicate tag with `q=0` (`NOTE`)**: exact `q=0` overrides `q>0` conservatively (e.g. `en-US;q=0, en-US;q=0.9` excludes `en-US`).
2. **`packages/core/src/machines/safe-origin.ts`**:
   - **IPv6 literal validation (`GAP`)**: line 14/18 accepts any `[0-9a-fA-F:]+` without enforcing RFC 4291 group count or single `::`, so `https://[::::]`, `https://[1::2::3]`, and `https://[1:2:3:4:5:6:7:8:9]` falsely pass.
   - **Leading zeros in port numbers (`minor GAP`)**: `ORIGIN_RE` allows `(\d{1,5})`, so `:0443` / `:00080` are accepted and normalized while 6-digit `:000080` is rejected.
   - **Hostname label validation (`minor GAP`)**: line 22 allows leading/trailing hyphens (`-bad.example.com`), labels >63 chars, and out-of-range numeric IPv4 literals (`999.999.999.999`).
   - **Trailing dot (`OK`)**: line 21 intentionally rejects trailing dots (`example.com.`), preventing origin-bypass mismatches.
   - **Opaque `null`, credentials, path/query/fragment, prefix spoofs (`OK`)**: properly rejected/blocked.
