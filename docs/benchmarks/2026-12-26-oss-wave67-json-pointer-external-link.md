# OSS Benchmark — Wave 67: RFC 6901 JSON Pointer & Smart External Link `rel`

- **Date:** 2026-12-26

## 1. Key Findings

1. **RFC 6901 JSON Pointer**:
   - Unescaping MUST replace `~1` → `/` *before* `~0` → `~` (otherwise `~01` mis-parses as `/` instead of `~1`).
   - Guard object traversal strictly against `__proto__`, `constructor`, and `prototype` keys to block prototype-pollution attacks.
2. **Modern `target="_blank"` & `rel` Handling**:
   - Mainstream browsers implicitly apply `noopener` on `target="_blank"`; keep explicit `noopener` for legacy enterprise compatibility while avoiding blind global `noreferrer` so partner/internal analytics stay intact.
   - Apply `noreferrer` (and optional `ugc`) explicitly when rendering untrusted user-generated content or privacy-sensitive outbound links.

## 2. Applied in Wave 67

- **`MonokJsonPointerService` (#37)**: Pure Swift/Kotlin/RN/UTS RFC 6901 token escaping + safe-key guard.
- **`@monok-ui/core` (`132 → 134`)**: `./json-pointer`, `./external-link-rel`.
- **`wave67` adapters + `Sculpted Solid` 57 CSS**: Smashes **`angular/web: 80`** (`98` standalone) and **`vue/web: 160`**.
- **Community #38**: `@community/webhook-endpoint-card` (`522` total target implementations!).
