'use client';

import React from 'react';
import type { Messages } from '../shared/messages.js';

export type Feedback = 'up' | 'down';

export interface AnswerBranch {
    /** Which answer is shown, from 0. */
    index: number;
    count: number;
    onChange: (index: number) => void;
}

export interface MessageActionsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onCopy'> {
    /** Shows a button that copies this text. */
    text?: string;
    onCopy?: (text: string) => void;
    /** Shows a button that asks for another answer. */
    onRegenerate?: () => void;
    /** What the reader thinks of it, when controlled. */
    feedback?: Feedback | null;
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

export const MessageActions = React.forwardRef<HTMLDivElement, MessageActionsProps>((_props, _ref) => null);

MessageActions.displayName = 'MessageActions';
