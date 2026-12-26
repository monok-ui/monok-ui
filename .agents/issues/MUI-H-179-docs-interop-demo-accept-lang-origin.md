# MUI-H-179: Interop Demo for `AcceptLanguageBadge` & `OriginTrustBadge`

- **Status:** closed
- **Commit:** pending-commit
- **Type:** docs
- **Owner:** helium-wave56
- **Created:** 2026-12-26

## Scope
- Add `examples/interop/accept-lang-origin-demo.html` consuming `../../design-packs/sculpted-solid/dist/index.css` with logical CSS, RTL/dark/preset toggles, `0` CSS `backdrop-filter:`, and `0` `innerHTML`.
- Demonstrates `<mk-wc-accept-language-badge>` (prefix matching, `q=0` exclusion before `*`, ancestor `q=0` fallback, all excluded) and `<mk-wc-origin-trust-badge>` (default port normalization, prefix spoof blocking, opaque `null`, invalid IPv6 `[::::]`, leading-zero port rejection, valid IPv6).
- Update `examples/interop/README.md` (`86` WC elements).
