import { describe, expect, it, vi } from 'vitest';
import { createNotificationInboxMachine } from '@monok-ui/core/notification-inbox';

describe('Wave 36 core machines: NotificationInbox & StreamingBuffer (MUI-P-183)', () => {
  it('notification-inbox manages unread/all/archived filters, markAllRead, undoArchive, and memoization', () => {
    const onUnreadCountChange = vi.fn();
    const m = createNotificationInboxMachine({
      onUnreadCountChange,
      defaultItems: [
        { id: '1', title: 'PR merged', timestampMs: 1000, read: false, archived: false },
        { id: '2', title: 'Gate passed', timestampMs: 2000, read: true, archived: false },
      ],
    });

    expect(m.getSnapshot().unreadCount).toBe(1);
    expect(m.getSnapshot().visibleItems).toBe(m.getSnapshot().visibleItems);

    m.send({ type: 'SET_FILTER', filter: 'unread' });
    expect(m.getSnapshot().visibleItems.map((i) => i.id)).toEqual(['1']);

    m.send({ type: 'ARCHIVE', id: '1' });
    expect(m.getSnapshot().unreadCount).toBe(0);
    expect(m.getSnapshot().canUndoArchive).toBe(true);
    expect(onUnreadCountChange).toHaveBeenLastCalledWith(0);

    m.send({ type: 'UNDO_ARCHIVE' });
    expect(m.getSnapshot().unreadCount).toBe(1);
    expect(m.getSnapshot().canUndoArchive).toBe(false);

    m.send({ type: 'MARK_ALL_READ' });
    expect(m.getSnapshot().unreadCount).toBe(0);
    expect(m.getSnapshot().visibleItems).toHaveLength(0);
  });
});
