'use client';

import { mergePartProps } from '@monok-ui/adapters/react';
import { formatFileSize } from '@monok-ui/ai';
import { useComposer, useFilePreview, type ComposerOptions } from '@monok-ui/ai/react';
import { ArrowUpIcon, FileTextIcon, PlusIcon, SquareIcon, XIcon } from 'lucide-react';
import React, { useImperativeHandle } from 'react';
import type { Messages } from '../shared/messages.js';
import { classNames } from './internal/class-names.js';
import { useMessages } from './internal/messages.js';
import { RoundButton } from './internal/round-button.js';

export interface ComposerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'defaultValue' | 'children'>, ComposerOptions {
    /** Shown while the field is empty. */
    placeholder?: string;
    /** Takes the focus when it appears. */
    autoFocus?: boolean;
    /** At the start of its foot, after the button that attaches: a model to choose, a switch. */
    tools?: React.ReactNode;
    /** At the end of its foot, before the button that sends. */
    trailing?: React.ReactNode;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

const Attachment: React.FC<{ file: File; label: string; disabled?: boolean; onRemove: () => void }> = ({ file, label, disabled, onRemove }) => {
    const preview = useFilePreview(file);
    return (
        <li className="mk-island-composer-file">
            {preview ? (
                <img className="mk-island-composer-picture" src={preview} alt="" />
            ) : (
                <span className="mk-island-composer-picture">
                    <FileTextIcon size={18} aria-hidden />
                </span>
            )}
            <span className="mk-island-composer-file-text">
                <b>{file.name}</b>
                {/* The size is written the same on a server and in every browser. */}
                <small>{formatFileSize(file.size, 'en')}</small>
            </span>
            <button type="button" className="mk-island-composer-remove" aria-label={label} disabled={disabled} onClick={onRemove}>
                <XIcon size={12} strokeWidth={3.5} aria-hidden />
            </button>
        </li>
    );
};

/** Where a message is written: a pad of paper that grows with the text, with its files above and its buttons below. The ref is the text field. */
export const Composer = React.forwardRef<HTMLTextAreaElement, ComposerProps>((props, ref) => {
    const {
        value, defaultValue, onValueChange, files, defaultFiles, onFilesChange, onSend, onStop, busy, disabled, submitKey, attachable, accept,
        maxFiles, maxFileSize, onFilesReject, maxRows, placeholder, autoFocus, tools, trailing, messages, className, 'aria-label': ariaLabel, ...rest
    } = props;
    const t = useMessages(messages);
    const composer = useComposer({
        value, defaultValue, onValueChange, files, defaultFiles, onFilesChange, onSend, onStop, busy, disabled, submitKey, attachable, accept,
        maxFiles, maxFileSize, onFilesReject, maxRows,
    });
    useImperativeHandle(ref, () => composer.inputRef.current!);
    const turnedAway = { type: t.rejectedType, size: t.rejectedSize, count: t.rejectedCount };
    const stops = composer.action.type === 'stop';

    const own = {
        ...composer.dropProps,
        // A press next to the text is a press on the field.
        onMouseDown: (event: React.MouseEvent<HTMLDivElement>) => {
            if ((event.target as Element).closest('button, a, input, select, textarea, [tabindex], .mk-island-composer-files')) return;
            event.preventDefault();
            composer.inputRef.current?.focus();
        },
    };

    return (
        <div
            className={classNames('mk-island mk-island-composer', disabled && 'mk-island-composer-disabled', className)}
            data-dragging={composer.dragging ? '' : undefined}
            {...mergePartProps(own, rest)}
        >
            {composer.files.length > 0 && (
                <ul className="mk-island-composer-files" aria-label={t.attachments}>
                    {composer.files.map((file, i) => (
                        <Attachment
                            key={`${file.name}-${file.size}-${file.lastModified}-${i}`}
                            file={file}
                            disabled={disabled}
                            label={t.removeFile(file.name)}
                            onRemove={() => composer.removeFile(i)}
                        />
                    ))}
                </ul>
            )}
            <textarea
                ref={composer.inputRef}
                className="mk-island-composer-field"
                aria-label={ariaLabel ?? t.message}
                placeholder={placeholder ?? t.message}
                autoFocus={autoFocus}
                {...composer.inputProps}
            />
            <div role="status" className="mk-island-composer-note">
                {composer.rejected.map(({ name, reason }, i) => (
                    <p key={i}>{turnedAway[reason](name)}</p>
                ))}
            </div>
            <div className="mk-island-composer-foot">
                {attachable && (
                    <>
                        <input ref={composer.pickerRef} {...composer.pickerProps} />
                        <RoundButton
                            className="mk-island-composer-attach"
                            label={t.attach}
                            icon={<PlusIcon size={20} strokeWidth={2.5} aria-hidden />}
                            disabled={disabled}
                            onClick={composer.openPicker}
                        />
                    </>
                )}
                {tools}
                <span className="mk-island-composer-gap" />
                {trailing}
                <button
                    type="button"
                    className={classNames('mk-island-composer-send', stops && 'mk-island-composer-stop')}
                    aria-label={stops ? t.stop : t.send}
                    // Not `disabled`, which would throw the focus away when an answer ends.
                    aria-disabled={!composer.action.enabled || undefined}
                    onClick={composer.press}
                >
                    {stops ? <SquareIcon size={14} fill="currentColor" aria-hidden /> : <ArrowUpIcon size={20} strokeWidth={3} aria-hidden />}
                </button>
            </div>
            {composer.dragging && (
                <div className="mk-island-composer-drop" aria-hidden>
                    {t.dropAttachments}
                </div>
            )}
        </div>
    );
});

Composer.displayName = 'Composer';
