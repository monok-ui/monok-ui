'use client';

import * as React from 'react';
import {
  attachMessageListAutoScroll,
  connectMessage,
  connectMessageList,
  toReactProps,
  type MessageFrom,
} from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { isShown, mergePartProps, useMergedRef } from '@monok-ui/adapters/react';

export type { MessageFrom };

export interface MessageListProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Shows an animated typing indicator bubble with a screen-reader label. */
  typing?: boolean;
  /** Message elements rendered inside the conversation log. */
  children?: React.ReactNode;
}

export const MessageList = React.forwardRef<HTMLDivElement, MessageListProps>(function MessageList(
  { typing = false, 'aria-label': ariaLabel, className, style, children, ...rest },
  ref
) {
  const { messages } = useMonokI18n();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, rootRef);
  const scrollerRef = React.useRef<ReturnType<typeof attachMessageListAutoScroll> | null>(null);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const controller = attachMessageListAutoScroll(el);
    scrollerRef.current = controller;
    return () => {
      controller.destroy();
      scrollerRef.current = null;
    };
  }, []);

  React.useEffect(() => {
    scrollerRef.current?.notifyChange();
  }, [typing]);

  const parts = connectMessageList({
    label: ariaLabel ?? messages.messagesLabel,
    typing,
    typingLabel: messages.typingIndicator,
  });

  return (
    <div
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={mergedRef}
    >
      {children}
      {typing ? (
        <div {...toReactProps(parts.typing)}>
          <div {...toReactProps(parts.typingBubble)}>
            <span {...toReactProps(parts.typingDot)} />
            <span {...toReactProps(parts.typingDot)} />
            <span {...toReactProps(parts.typingDot)} />
            <span {...toReactProps(parts.typingText)}>{messages.typingIndicator}</span>
          </div>
        </div>
      ) : null}
    </div>
  );
});

export interface MessageProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Sender side for alignment, color and grouping. */
  from: MessageFrom;
  /** Optional sender name shown above the first bubble in a group. */
  author?: string;
  /** Optional avatar element shown beside the last bubble in a group. */
  avatar?: React.ReactNode;
  /** Optional timestamp shown in the metadata line under the bubble. */
  time?: string;
  /** Optional delivery status shown under the bubble. */
  status?: string;
  /** Bubble content. */
  children?: React.ReactNode;
}

export const Message = React.forwardRef<HTMLDivElement, MessageProps>(function Message(
  { from, author, avatar, time, status, className, style, children, ...rest },
  ref
) {
  const parts = connectMessage({ from, author });
  const showMeta = isShown(time) || isShown(status);

  return (
    <div
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={ref}
    >
      {isShown(avatar) ? <div {...toReactProps(parts.avatar)}>{avatar}</div> : null}
      <div {...toReactProps(parts.body)}>
        {isShown(author) ? <span {...toReactProps(parts.author)}>{author}</span> : null}
        <div {...toReactProps(parts.bubble)}>{children}</div>
        {showMeta ? (
          <div {...toReactProps(parts.meta)}>
            {isShown(time) ? <span {...toReactProps(parts.time)}>{time}</span> : null}
            {isShown(status) ? <span {...toReactProps(parts.status)}>{status}</span> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
});
