# MUI-P-183: Core machines NotificationInbox & StreamingBuffer

- Status: closed
- Type: fr
- Owner: parent
- Created: 2026-12-26
- Closed: 2026-12-26
- Commit: pending-commit

## Summary
Added zero-DOM `notification-inbox.ts` (`all`/`unread`/`archived`, `MARK_ALL_READ`, `UNDO_ARCHIVE`, memoized `visibleItems`) and `streaming-buffer.ts` (token coalescing + `reducedMotion` instant flush) bringing `@monok-ui/core` to **79 named subpaths / 80 exports**.
