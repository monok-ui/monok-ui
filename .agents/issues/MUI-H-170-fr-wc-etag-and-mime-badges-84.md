# MUI-H-170: Web Components Wave 55 (`etag-status-pill`, `mime-type-badge` — 84 Elements)

- **Status:** closed
- **Commit:** pending-commit
- **Type:** fr
- **Owner:** helium-wave55
- **Created:** 2026-12-26

## Scope
Add 2 non-destructive Light DOM Web Components to `packages/wc/` (`82 -> 84` elements milestone), each with `/register` side-effect subpath exports in `packages/wc/package.json` and re-exported from `packages/wc/src/index.ts`:
- `etag-status-pill` (`<mk-wc-etag-status-pill>`): non-destructive Light DOM pill implementing RFC 9110 §8.8.3 / §13.1.2 strong/weak ETag parsing, quote-aware `If-None-Match` list splitting (handles quoted-string commas such as `"a,b", "c"`), case-sensitive `W/` without surrounding whitespace, and control-char / `>0xFF` guards.
- `mime-type-badge` (`<mk-wc-mime-type-badge>`): non-destructive Light DOM badge implementing RFC 9110 §8.3.1 MIME type parsing with active-content inline guard (marks `text/html`, `image/svg+xml`, `application/xhtml+xml`, JS/ECMAScript, XML as `data-safe-inline="false"`), charset control-char rejection, and wildcard pattern matcher helper.

Add unit tests in `packages/wc/src/wc.test.ts`.
