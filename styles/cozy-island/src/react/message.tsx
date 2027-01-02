'use client';

import { useMessageEditor, type MessageEditorOptions } from '@monok-ui/ai/react';
import { CircleAlertIcon, PencilIcon, RotateCwIcon } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import type { Messages } from '../shared/messages.js';
import { Button } from './button.js';
import { classNames } from './internal/class-names.js';
import { useMessages } from './internal/messages.js';
import { RoundButton } from './internal/round-button.js';

export interface MessageProps extends React.HTMLAttributes<HTMLElement> {
    /** Who wrote it. */
    from: 'user' | 'assistant';
    /** What it says: text, a Markdown, a Reasoning, a ToolCall, or several. */
    children?: React.ReactNode;
    /** Beside it, such as an Avatar. */
    avatar?: React.ReactNode;
    /** Files that came with it, above its text. */
    attachments?: React.ReactNode;
    /** An answer that has nothing to show yet. */
    pending?: boolean;
    /** It went wrong. `true` says so in general, anything else is shown instead. What had arrived stays. */
    error?: React.ReactNode;
    /** Shows a button to try again next to the error. */
    onRetry?: () => void;
    /** Below it, such as MessageActions. Shown on hover and focus, and always with `actionsVisible` or a finger. */
    actions?: React.ReactNode;
    /** Shows the actions all the time. */
    actionsVisible?: boolean;
    /** Its text when it is edited. Needed with `onEdit`, unless it holds nothing but text. */
    text?: string;
    /** Shows a button to edit it, and gets the new text. */
    onEdit?: (text: string) => void;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

const Editor: React.FC<MessageEditorOptions & { t: Messages }> = ({ t, ...options }) => {
    const editor = useMessageEditor(options);
    return (
        <div className="mk-island-message-editor">
            <textarea ref={editor.ref} className="mk-island-message-field" aria-label={t.editMessage} {...editor.inputProps} />
            <div className="mk-island-message-editor-foot">
                <Button size="small" type="text" onClick={options.onCancel}>
                    {t.cancel}
                </Button>
                <Button size="small" type="default" disabled={!editor.canSubmit} onClick={editor.submit}>
                    {t.send}
                </Button>
            </div>
        </div>
    );
};

/** One turn of a conversation: a yellow note from the reader, or a sheet of letter paper with the answer. */
export const Message = React.forwardRef<HTMLElement, MessageProps>(
    ({ from, children, avatar, attachments, pending = false, error, onRetry, actions, actionsVisible, text, onEdit, messages, className, ...rest }, ref) => {
        const t = useMessages(messages);
        const [editing, setEditing] = useState(false);
        const pencil = useRef<HTMLButtonElement>(null);
        const edited = useRef(false);
        // The field is gone, so the focus goes back to what opened it.
        useEffect(() => {
            if (edited.current && !editing) pencil.current?.focus();
            edited.current = editing;
        }, [editing]);

        const failed = error !== undefined && error !== null && error !== false;
        const waiting = pending && !failed;
        const source = text ?? (typeof children === 'string' ? children : '');
        const bare = children === undefined || children === null || children === '' || children === false;
        return (
            <article
                ref={ref}
                aria-label={from === 'user' ? t.you : t.assistant}
                aria-busy={pending || undefined}
                className={classNames('mk-island mk-island-message', `mk-island-message-${from}`, className)}
                {...rest}
            >
                {avatar && <div className="mk-island-message-avatar">{avatar}</div>}
                <div className="mk-island-message-body">
                    {attachments}
                    {editing && onEdit ? (
                        <Editor
                            t={t}
                            text={source}
                            onCancel={() => setEditing(false)}
                            onSubmit={(next) => {
                                setEditing(false);
                                if (next !== source) onEdit(next);
                            }}
                        />
                    ) : bare && !waiting ? null : (
                        <div className="mk-island-message-paper">
                            {bare ? null : children}
                            {waiting && (
                                <div className="mk-island-message-pending" role="status">
                                    <span className="mk-island-unseen">{t.writing}</span>
                                    <i aria-hidden />
                                    <i aria-hidden />
                                    <i aria-hidden />
                                </div>
                            )}
                        </div>
                    )}
                    {failed && (
                        <div className="mk-island-message-error" role="alert">
                            <CircleAlertIcon size={18} color="var(--mk-island-status-error)" aria-hidden />
                            <span>{error === true ? t.failed : error}</span>
                            {onRetry && (
                                <Button size="small" icon={<RotateCwIcon size={14} aria-hidden />} onClick={onRetry}>
                                    {t.retry}
                                </Button>
                            )}
                        </div>
                    )}
                    {(actions || onEdit) && !editing && (
                        <div className="mk-island-message-foot" data-visible={actionsVisible ? '' : undefined}>
                            {onEdit && <RoundButton ref={pencil} label={t.edit} icon={<PencilIcon size={16} aria-hidden />} onClick={() => setEditing(true)} />}
                            {actions}
                        </div>
                    )}
                </div>
            </article>
        );
    }
);

Message.displayName = 'Message';
