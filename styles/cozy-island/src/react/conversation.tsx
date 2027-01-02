'use client';

import { useFollowScroll } from '@monok-ui/ai/react';
import { useMergedRef } from '@monok-ui/adapters/react';
import { ArrowDownIcon } from 'lucide-react';
import React, { useRef } from 'react';
import type { Messages } from '../shared/messages.js';
import { classNames } from './internal/class-names.js';
import { useMessages } from './internal/messages.js';

export interface ConversationProps extends React.HTMLAttributes<HTMLDivElement> {
    /** The messages. */
    children?: React.ReactNode;
    /** Stands below the messages, such as a Composer. */
    footer?: React.ReactNode;
    /** An answer is being written: screen readers wait for the end of it before they read it out. */
    busy?: boolean;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

/**
 * A conversation that scrolls. It stays at its end while an answer grows, lets go as soon as the
 * reader scrolls up, and then shows a button that leads back. It fills the height it is given. The
 * ref is the element that scrolls.
 */
export const Conversation = React.forwardRef<HTMLDivElement, ConversationProps>(
    ({ children, footer, busy = false, messages, className, style, 'aria-label': ariaLabel, ...rest }, ref) => {
        const t = useMessages(messages);
        const { scrollerRef, contentRef, atEnd, scrollToEnd } = useFollowScroll('.mk-island-message-user');
        const view = useRef<HTMLDivElement>(null);
        const inner = useMergedRef<HTMLDivElement>(scrollerRef, view);
        const merged = useMergedRef(ref, inner);
        return (
            <div className={classNames('mk-island mk-island-conversation', className)} style={style}>
                <div className="mk-island-conversation-frame">
                    <div
                        role="log"
                        tabIndex={0}
                        aria-label={ariaLabel ?? t.conversation}
                        aria-busy={busy || undefined}
                        {...rest}
                        ref={merged}
                        className="mk-island-conversation-view"
                    >
                        <div ref={contentRef} className="mk-island-conversation-content">
                            {children}
                        </div>
                    </div>
                    <button
                        type="button"
                        className="mk-island-conversation-end"
                        data-shown={atEnd ? undefined : ''}
                        aria-label={t.toEnd}
                        onClick={() => {
                            scrollToEnd();
                            // The button goes away, and the keyboard goes on from the messages.
                            view.current?.focus({ preventScroll: true });
                        }}
                    >
                        <ArrowDownIcon size={20} strokeWidth={3} aria-hidden />
                    </button>
                </div>
                {footer && <div className="mk-island-conversation-foot">{footer}</div>}
            </div>
        );
    }
);

Conversation.displayName = 'Conversation';
