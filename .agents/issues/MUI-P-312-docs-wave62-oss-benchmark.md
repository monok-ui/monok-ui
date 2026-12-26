# MUI-P-312: OSS Benchmark — OWASP CSV Injection Neutralization & Lightweight Meter Patterns

- **Status:** closed
- **Type:** docs
- **Owner:** parent
- **Created:** 2026-12-26
- **Closed:** 2026-12-26
- **Commit:** pending-commit

## Scope
Benchmark OWASP CSV/Formula Injection neutralization (`= + - @ \t \r \n` plus full-width Unicode `＝ ＋ － ＠`, single-quote prefixing instead of obsolete `\t` prefixing), RFC 4180 cell quoting, and React Aria / Ark UI / Mantine lightweight `Meter` / ratio primitives.

## Outcome
Documented in [2026-12-26-oss-wave62-csv-injection-ratio-meter.md](file:///D:/Creative/monok-ui/docs/benchmarks/2026-12-26-oss-wave62-csv-injection-ratio-meter.md) and applied across `MonokCsvEscapeService` (#33), `@monok-ui/core` (`csv-safe`, `ratio-clamp`), `wave62` adapters, and `@community/audit-export-card` (#33).
