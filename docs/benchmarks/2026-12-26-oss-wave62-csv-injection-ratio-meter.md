# OSS Benchmark — Wave 62: OWASP CSV Injection Neutralization & Lightweight Meter Primitives

- **Date:** 2026-12-26
- **Scope:** Export safety for data tables & audit logs + lightweight ratio/quota status semantics

## 1. Key Findings from Open-Source Libraries & Standards

1. **OWASP CSV Injection + RFC 4180 (TanStack Table / Filament / Symfony CSV exporters)**:
   - Dangerous leading characters evaluated as formulas by Excel, Google Sheets, and LibreOffice Calc include ASCII `=`, `+`, `-`, `@`, `\t` (`0x09`), `\r` (`0x0D`), `\n` (`0x0A`), **and full-width Unicode equivalents** `＝`, `＋`, `－`, `＠` for East Asian locales.
   - Older libraries prefixed `\t` to disarm formulas — now obsolete because modern spreadsheet parsers treat a leading tab as a formula vector itself.
   - **Recommended contract**: Prefix a literal single quote (`'`) whenever the raw value starts with any dangerous character (when `neutralizeFormulas` is enabled), double internal `"` → `""`, and wrap in RFC 4180 double quotes whenever the cell contains `,`, `"`, `\r`, `\n`, or was neutralized.

2. **Lightweight Ratio / Meter Semantics (React Aria `useMeter`, Ark UI `Meter`, Mantine `Progress`/`RingProgress`)**:
   - Headless kits standardize numeric clamping (`0..100` finite-safe) plus WHATWG `<meter>` status bands (`optimum` / `suboptimum` / `even-less-good`) rather than bundling heavy charting engines (charts/data-viz remain out of scope for Monok UI).
   - Paired with zero-blur logical CSS (`inline-size`, `padding-inline`, `forced-colors: active`), this gives SaaS dashboards clean quota, seat, and audit-export meters without chart library weight.

## 2. Decisions Applied in Wave 62

- **`MonokCsvEscapeService` (#33)**: Pure Swift + Kotlin + RN Expo + UTS parity implementing OWASP single-quote neutralization + RFC 4180 escaping, verified on macOS Tahoe.
- **`@monok-ui/core` (`122 → 124`)**: `./csv-safe` (`escapeCsvCell`, `serializeCsvRow`, `serializeCsvTable`) and `./ratio-clamp` (`clampRatio`, `computeMeterStatus`).
- **`wave62` adapters & `Sculpted Solid` 52 CSS**: `CsvExportPreview` & `QuotaRatioBar` across React, Vue, and Angular (`88` standalone / `74` targets).
- **`@community/audit-export-card` (#33)**: Zero-core-coupling React + Vue + CSS template pushing the marketplace to **200 MIT manifests**.
