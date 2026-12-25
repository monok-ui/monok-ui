import { defineComponent, h, watch, type PropType } from 'vue';
import {
  createNotificationInboxMachine,
  createStreamingBufferMachine,
  type InboxFilter,
  type NotificationItem,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

const INBOX_TABS: readonly InboxFilter[] = ['all', 'unread', 'archived'];

export const MkNotificationInbox = defineComponent({
  name: 'MkNotificationInbox',
  props: {
    defaultItems: { type: Array as PropType<NotificationItem[]>, default: () => [] },
    defaultFilter: { type: String as PropType<InboxFilter>, default: 'all' },
    ariaLabel: { type: String, default: 'Notifications' },
    emptyLabel: { type: String, default: 'You are all caught up.' },
  },
  emits: ['unreadCountChange'],
  setup(props, { emit }) {
    const { snapshot, send } = useMachine(createNotificationInboxMachine, () => ({
      defaultItems: props.defaultItems,
      defaultFilter: props.defaultFilter,
      onUnreadCountChange: (count: number) => emit('unreadCountChange', count),
    }));

    return () =>
      h('section', { 'aria-label': props.ariaLabel, 'data-scope': 'notification-inbox', 'data-part': 'root' }, [
        h('header', { 'data-part': 'header' }, [
          h(
            'div',
            { role: 'tablist', 'data-part': 'tabs' },
            INBOX_TABS.map((tab) =>
              h(
                'button',
                {
                  key: tab,
                  type: 'button',
                  role: 'tab',
                  'aria-selected': snapshot.value.filter === tab,
                  'data-part': 'tab',
                  onClick: () => send({ type: 'SET_FILTER', filter: tab }),
                },
                tab === 'unread' ? `Unread (${snapshot.value.unreadCount})` : tab
              )
            )
          ),
          snapshot.value.unreadCount > 0
            ? h(
                'button',
                {
                  type: 'button',
                  'data-part': 'mark-all',
                  onClick: () => send({ type: 'MARK_ALL_READ' }),
                },
                'Mark all read'
              )
            : null,
        ]),
        snapshot.value.visibleItems.length === 0
          ? h('p', { 'data-part': 'empty' }, props.emptyLabel)
          : h(
              'ul',
              { 'data-part': 'list' },
              snapshot.value.visibleItems.map((item) =>
                h('li', { key: item.id, 'data-part': 'item', 'data-read': item.read ? 'true' : 'false' }, [
                  h('span', { 'data-part': 'title' }, item.title),
                  h(
                    'button',
                    {
                      type: 'button',
                      'data-part': 'archive',
                      onClick: () => send({ type: 'ARCHIVE', id: item.id }),
                    },
                    'Archive'
                  ),
                ])
              )
            ),
      ]);
  },
});

export const MkBufferedStreamingText = defineComponent({
  name: 'MkBufferedStreamingText',
  props: {
    text: { type: String, required: true },
    reducedMotion: { type: Boolean, default: false },
    charsPerTick: { type: Number, default: 4 },
  },
  setup(props) {
    const { snapshot, send } = useMachine(createStreamingBufferMachine, () => ({
      reducedMotion: props.reducedMotion,
      charsPerTick: props.charsPerTick,
    }));

    watch(
      () => [props.text, props.reducedMotion] as const,
      ([nextText, rm]) => {
        send({ type: 'START' });
        send({ type: 'PUSH', chunk: nextText });
        if (rm) send({ type: 'COMPLETE' });
      },
      { immediate: true }
    );

    return () =>
      h(
        'span',
        {
          'data-scope': 'streaming-text',
          'data-part': 'root',
          'data-streaming': snapshot.value.isStreaming ? 'true' : undefined,
        },
        snapshot.value.renderedText || (props.reducedMotion ? props.text : '')
      );
  },
});
