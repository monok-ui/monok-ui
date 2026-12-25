'use client';

import * as React from 'react';
import {
  createNotificationInboxMachine,
  createStreamingBufferMachine,
  type InboxFilter,
  type NotificationInboxProps,
  type StreamingBufferProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export interface NotificationInboxComponentProps extends NotificationInboxProps {
  ariaLabel?: string;
  emptyLabel?: string;
  markAllLabel?: string;
  undoLabel?: string;
  className?: string;
}

const INBOX_TABS: readonly InboxFilter[] = ['all', 'unread', 'archived'];

/**
 * Linear / Novu-inspired `NotificationInbox` with unread/all/archived tabs,
 * `Mark all read`, archive + single-step undo, and live unread badge count.
 */
export function NotificationInbox({
  ariaLabel = 'Notifications',
  emptyLabel = 'You are all caught up.',
  markAllLabel = 'Mark all read',
  undoLabel = 'Undo archive',
  className,
  ...machineProps
}: NotificationInboxComponentProps): React.ReactElement {
  const [snapshot, send] = useMachine(createNotificationInboxMachine, machineProps);

  return (
    <section
      aria-label={ariaLabel}
      data-scope="notification-inbox"
      data-part="root"
      className={className}
    >
      <header data-part="header">
        <div role="tablist" aria-label="Filter notifications" data-part="tabs">
          {INBOX_TABS.map((tab) => {
            const active = snapshot.filter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={active}
                data-part="tab"
                data-active={active ? 'true' : undefined}
                onClick={() => send({ type: 'SET_FILTER', filter: tab })}
              >
                {tab === 'unread' ? `Unread (${snapshot.unreadCount})` : tab}
              </button>
            );
          })}
        </div>
        <div data-part="actions">
          {snapshot.canUndoArchive ? (
            <button type="button" data-part="undo" onClick={() => send({ type: 'UNDO_ARCHIVE' })}>
              {undoLabel}
            </button>
          ) : null}
          {snapshot.unreadCount > 0 ? (
            <button type="button" data-part="mark-all" onClick={() => send({ type: 'MARK_ALL_READ' })}>
              {markAllLabel}
            </button>
          ) : null}
        </div>
      </header>

      {snapshot.visibleItems.length === 0 ? (
        <p data-part="empty">{emptyLabel}</p>
      ) : (
        <ul data-part="list">
          {snapshot.visibleItems.map((item) => (
            <li
              key={item.id}
              data-part="item"
              data-read={item.read ? 'true' : 'false'}
              data-tone={item.tone ?? 'info'}
            >
              <div data-part="content">
                <div data-part="title">{item.title}</div>
                {item.body ? <div data-part="body">{item.body}</div> : null}
              </div>
              <div data-part="item-actions">
                <button
                  type="button"
                  data-part="toggle-read"
                  onClick={() =>
                    send({ type: item.read ? 'MARK_UNREAD' : 'MARK_READ', id: item.id })
                  }
                >
                  {item.read ? 'Unread' : 'Read'}
                </button>
                {!item.archived ? (
                  <button
                    type="button"
                    data-part="archive"
                    onClick={() => send({ type: 'ARCHIVE', id: item.id })}
                  >
                    Archive
                  </button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export interface BufferedStreamingTextProps extends StreamingBufferProps {
  text: string;
  showCursor?: boolean;
  className?: string;
}

/**
 * Reduced-motion-safe AI `BufferedStreamingText` display powered by `createStreamingBufferMachine`.
 */
export function BufferedStreamingText({
  text,
  showCursor = true,
  reducedMotion = false,
  charsPerTick = 4,
  className,
}: BufferedStreamingTextProps): React.ReactElement {
  const [snapshot, send] = useMachine(createStreamingBufferMachine, {
    reducedMotion,
    charsPerTick,
  });

  React.useEffect(() => {
    send({ type: 'START' });
    send({ type: 'PUSH', chunk: text });
    if (reducedMotion) {
      send({ type: 'COMPLETE' });
    }
  }, [text, reducedMotion, send]);

  const rendered = snapshot.renderedText || (reducedMotion ? text : '');

  return (
    <span
      data-scope="streaming-text"
      data-part="root"
      data-streaming={snapshot.isStreaming ? 'true' : undefined}
      className={className}
    >
      {rendered}
      {showCursor && snapshot.isStreaming && !reducedMotion ? (
        <span data-part="cursor" aria-hidden="true" />
      ) : null}
    </span>
  );
}
