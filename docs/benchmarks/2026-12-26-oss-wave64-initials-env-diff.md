# OSS Benchmark — Wave 64: Unicode-Safe Avatar Initials & Env-Key Guardrails

- **Date:** 2026-12-26

## 1. Patterns Benchmarked

1. **Deterministic Avatar Initials (Mantine / Clerk / Linear)**:
   - Split display names cleanly on whitespace, use Unicode code-point iteration (`Array.from`) so surrogate-pair emoji/non-BMP characters never split mid-pair, and hash the normalized name with deterministic FNV-1a to select palette tone slots consistently across SSR and client hydration (zero `Math.random()`).
2. **POSIX Env-Key Guardrails (Vercel / Railway / Fly.io dashboards)**:
   - Enforce `^[A-Z_][A-Z0-9_]*$` and max length (`128`), and surface explicit `risky` warnings when users edit high-impact runtime keys (`PATH`, `LD_PRELOAD`, `NODE_OPTIONS`, `DYLD_INSERT_LIBRARIES`) without silently stripping them.
3. **Secret Rotation & Domain Verification Rows**:
   - Compact zero-blur status rows showing expiry/rotation age or DNS TXT/CNAME verification state (`verified` / `pending` / `failed`), RTL logical CSS, and `forced-colors: active`.

## 2. Applied in Wave 64

- **`MonokDurationService` (#34)**: Swift/Kotlin/RN/UTS parity for Wave 63 `formatDurationMs`.
- **`@monok-ui/core` (`126 → 128`)**: `./initials-avatar`, `./env-key-validate`.
- **`wave64` adapters + `Sculpted Solid` 54 CSS**: Smashes **`react/web: 200+`**.
- **Community #35 & #36**: `@community/secret-rotation-row` & `@community/domain-verify-card` — smashes **`500+` target implementations** (`501`)!
