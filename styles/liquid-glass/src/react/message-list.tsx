'use client';

import * as React from 'react';
import { attachMessageListAutoScroll, connectMessage, connectMessageList, type MessageFrom } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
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
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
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
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={mergedRef}
    >
      {children}
      {typing ? (
        <div {...toPartProps(parts.typing)}>
          <div {...toPartProps(parts.typingBubble)}>
            <span {...toPartProps(parts.typingDot)} />
            <span {...toPartProps(parts.typingDot)} />
            <span {...toPartProps(parts.typingDot)} />
            <span {...toPartProps(parts.typingText)}>{messages.typingIndicator}</span>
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
  const __mkTheme = useTheme();
  const parts = connectMessage({ from, author });
  const showMeta = isShown(time) || isShown(status);

  return (
    <div
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      {isShown(avatar) ? <div {...toPartProps(parts.avatar)}>{avatar}</div> : null}
      <div {...toPartProps(parts.body)}>
        {isShown(author) ? <span {...toPartProps(parts.author)}>{author}</span> : null}
        <div {...toPartProps(parts.bubble)}>{children}</div>
        {showMeta ? (
          <div {...toPartProps(parts.meta)}>
            {isShown(time) ? <span {...toPartProps(parts.time)}>{time}</span> : null}
            {isShown(status) ? <span {...toPartProps(parts.status)}>{status}</span> : null}
          </div>
        ) : null}
      </div>
    </div>
  );
});
