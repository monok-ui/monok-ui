# MUI-H-176: Web Components Wave 56 (`accept-language-badge`, `origin-trust-badge` — 86 Elements)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave56
- **Created:** 2026-12-26

## Scope
Add 2 non-destructive Light DOM Web Components to `packages/wc/` (`84 -> 86` elements milestone), each with `/register` side-effect subpath exports in `packages/wc/package.json` and re-exported from `packages/wc/src/index.ts`:
- `accept-language-badge` (`<mk-wc-accept-language-badge>`): non-destructive Light DOM badge implementing RFC 9110 §12.5.4 `Accept-Language` q-value parsing (duplicate `q=` rejected), exact and ancestor-prefix `q=0` exclusions before wildcard `*`, and header-order tie-breaking.
- `origin-trust-badge` (`<mk-wc-origin-trust-badge>`): non-destructive Light DOM badge implementing exact W3C/WHATWG `(scheme, host, port)` origin matching blocking prefix spoofs, opaque `null`, credentials, paths/queries/fragments, trailing dots, leading-zero ports, invalid host labels, out-of-range IPv4 literals, and malformed IPv6 literals (`[::::]`, `[1::2::3]`, >8 groups).

Add unit tests in `packages/wc/src/wc.test.ts` and update `packages/wc/README.md` (`86` elements).
