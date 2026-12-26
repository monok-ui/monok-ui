# MUI-H-147: `@monok-ui/wc` 74 -> 76 Light DOM Web Components (`json-path-pill` & `external-link`)

- Status: closed
- Type: fr
- Owner: helium
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added 2 non-destructive Light DOM Web Components to `packages/wc/` (`74 -> 76` elements), each with `/register` side-effect subpath export in `packages/wc/package.json` and exported from `packages/wc/src/index.ts`, plus unit tests in `packages/wc/src/wc.test.ts` (187 -> **194** passed):
- `json-path-pill` (`<mk-wc-json-path-pill>`): validates & formats RFC 6901 JSON Pointer strings (unescaping `~1` -> `/`, `~0` -> `~`, rejecting invalid unescaped `~` and forbidden prototype keys), preserves framework-owned children.
- `external-link` (`<mk-wc-external-link>`): enhances anchor links with safe `rel="noopener noreferrer"` when `target="_blank"` (opt-out `strip-referrer="false"` for `noopener` only, matching `external-link-rel.ts`), detects external origin safely, preserves hand-authored anchor `rel` tokens across updates, and blocks `javascript:`/`data:`/`vbscript:` hrefs (including ASCII control/whitespace-obfuscated variants) cleanly.
