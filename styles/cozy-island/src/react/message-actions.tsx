'use client';

import { stepBranch } from '@monok-ui/ai';
import { useCopy } from '@monok-ui/ai/react';
import {
    CheckIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    CopyIcon,
    RotateCwIcon,
    ThumbsDownIcon,
    ThumbsUpIcon,
    XIcon,
} from 'lucide-react';
import React from 'react';
import type { Messages } from '../shared/messages.js';
import { classNames } from './internal/class-names.js';
import { useMessages } from './internal/messages.js';
import { RoundButton } from './internal/round-button.js';
import { useControllable } from './internal/use-controllable.js';
import { Tooltip } from './tooltip.js';

export type Feedback = 'up' | 'down';

export interface AnswerBranch {
    /** Which answer is shown, from 0. */
    index: number;
    /** How many answers there are. */
    count: number;
    /** Called with the answer to show. */
    onChange: (index: number) => void;
}

export interface MessageActionsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onCopy'> {
    /** Shows a button that copies this text. */
    text?: string;
    /** Called once the text is copied. */
    onCopy?: (text: string) => void;
    /** Shows a button that asks for another answer. */
    onRegenerate?: () => void;
    /** What the reader thinks of it, when controlled. */
    feedback?: Feedback | null;
    /** What the reader thinks of it at first. This alone shows the two buttons, too. */
    defaultFeedback?: Feedback | null;
    /** Shows two buttons to rate it. Pressing the chosen one again takes it back (null). */
    onFeedbackChange?: (feedback: Feedback | null) => void;
    /** Several answers to one question. Shown from two on. */
    branch?: AnswerBranch;
    /** Rests what changes the conversation, while an answer is being written. Copying and rating still work. */
    disabled?: boolean;
    /** More buttons, after the others. */
    children?: React.ReactNode;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

/** Buttons under a message: branch, copy, regenerate, rating, and anything else. */
export const MessageActions = React.forwardRef<HTMLDivElement, MessageActionsProps>(
    (
        {
            text,
            onCopy,
            onRegenerate,
            feedback,
            defaultFeedback,
            onFeedbackChange,
            branch,
            disabled = false,
            children,
            messages,
            className,
            ...rest
        },
        ref
    ) => {
        const t = useMessages(messages);
        const [copyState, copy] = useCopy(onCopy);
        const [rating, setRating] = useControllable<Feedback | null>(feedback, defaultFeedback ?? null, onFeedbackChange);

        const showBranch = branch !== undefined && branch.count > 1;
        const showCopy = text !== undefined;
        const showRegenerate = onRegenerate !== undefined;
        const showRating = onFeedbackChange !== undefined || feedback !== undefined || defaultFeedback !== undefined;

        const prevTarget = showBranch ? stepBranch(branch.index, branch.count, -1) : null;
        const nextTarget = showBranch ? stepBranch(branch.index, branch.count, 1) : null;
        const prevDisabled = disabled || prevTarget === null;
        const nextDisabled = disabled || nextTarget === null;

        const copyLabel = copyState === 'copied' ? t.copied : copyState === 'failed' ? t.copyFailed : t.copy;
        const copyIcon =
            copyState === 'copied' ? (
                <CheckIcon size={16} aria-hidden />
            ) : copyState === 'failed' ? (
                <XIcon size={16} aria-hidden />
            ) : (
                <CopyIcon size={16} aria-hidden />
            );
        const copyStatus = copyState === 'copied' ? t.copied : copyState === 'failed' ? t.copyFailed : '';

        return (
            <div ref={ref} className={classNames('mk-island mk-island-message-actions', className)} {...rest}>
                {showBranch && (
                    <div className="mk-island-message-actions-branch">
                        <Tooltip title={t.previousAnswer}>
                            <RoundButton
                                label={t.previousAnswer}
                                icon={<ChevronLeftIcon className="mk-island-flip" size={16} aria-hidden />}
                                aria-disabled={prevDisabled || undefined}
                                onClick={() => {
                                    if (!prevDisabled && prevTarget !== null) branch.onChange(prevTarget);
                                }}
                            />
                        </Tooltip>
                        <span className="mk-island-message-actions-count" dir="ltr" aria-hidden>
                            {branch.index + 1} / {branch.count}
                        </span>
                        <Tooltip title={t.nextAnswer}>
                            <RoundButton
                                label={t.nextAnswer}
                                icon={<ChevronRightIcon className="mk-island-flip" size={16} aria-hidden />}
                                aria-disabled={nextDisabled || undefined}
                                onClick={() => {
                                    if (!nextDisabled && nextTarget !== null) branch.onChange(nextTarget);
                                }}
                            />
                        </Tooltip>
                        <span role="status" className="mk-island-unseen">
                            {t.answerOf(branch.index + 1, branch.count)}
                        </span>
                    </div>
                )}
                {showCopy && (
                    <>
                        <Tooltip title={copyLabel}>
                            <RoundButton
                                label={copyLabel}
                                icon={copyIcon}
                                className={classNames(
                                    copyState === 'copied' && 'mk-island-message-actions-copied',
                                    copyState === 'failed' && 'mk-island-message-actions-failed'
                                )}
                                onClick={() => {
                                    void copy(text);
                                }}
                            />
                        </Tooltip>
                        <span role="status" className="mk-island-unseen">
                            {copyStatus}
                        </span>
                    </>
                )}
                {showRegenerate && (
                    <Tooltip title={t.regenerate}>
                        <RoundButton
                            label={t.regenerate}
                            icon={<RotateCwIcon size={16} aria-hidden />}
                            aria-disabled={disabled || undefined}
                            onClick={() => {
                                if (!disabled) onRegenerate();
                            }}
                        />
                    </Tooltip>
                )}
                {showRating && (
                    <>
                        <Tooltip title={t.goodAnswer}>
                            <RoundButton
                                label={t.goodAnswer}
                                icon={<ThumbsUpIcon size={16} aria-hidden />}
                                aria-pressed={rating === 'up'}
                                onClick={() => setRating(rating === 'up' ? null : 'up')}
                            />
                        </Tooltip>
                        <Tooltip title={t.badAnswer}>
                            <RoundButton
                                label={t.badAnswer}
                                icon={<ThumbsDownIcon size={16} aria-hidden />}
                                aria-pressed={rating === 'down'}
                                onClick={() => setRating(rating === 'down' ? null : 'down')}
                            />
                        </Tooltip>
                    </>
                )}
                {children}
            </div>
        );
    }
);

MessageActions.displayName = 'MessageActions';
