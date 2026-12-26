# Wave 61 OSS Benchmark — Slug/Filename Safety & Page-Slice Math

- **Date**: 2026-12-26
- **Issue**: `MUI-P-307`
- **Scope**: Cross-OS safe slug and download filename sanitization (`MonokSlugService` + `slug-utils`), deterministic `chunk-pager` windowing, and `@community/team-seat-meter`.

## References Studied

| Pattern | Open-Source / Platform References | Key Takeaway Adopted in Monok UI |
| :--- | :--- | :--- |
| **Safe filename sanitization** | `sanitize-filename`, Windows Win32 reserved names spec | Strip `/\:*?"<>|`, ASCII control chars, trailing dots/spaces, and prefix Windows reserved basenames (`CON`, `PRN`, `AUX`, `NUL`, `COM1..9`, `LPT1..9`) with `_` so exports work on Windows, macOS, and iOS/Android alike. |
| **Page-slice window math** | TanStack Table pagination state, Material/Radix pagination range | Pure `computePageSlice({ total, page, pageSize })` returning `startIndex`, `endIndexExclusive`, `rangeStart`, `rangeEnd`, and `totalPages` with finite guards. |

## Out-of-Scope Reconfirmation
- Charts/data-visualization engines and rich-text WYSIWYG editors remain explicitly out of scope.
