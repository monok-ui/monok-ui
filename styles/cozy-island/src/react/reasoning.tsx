'use client';

import React from 'react';
import type { Messages } from '../shared/messages.js';

export interface ReasoningProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** What the model thought: text or a Markdown. */
    children?: React.ReactNode;
    /** It is thinking right now. */
    streaming?: boolean;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Opens while it thinks and closes afterwards, until the reader opens or closes it. Default true. */
    auto?: boolean;
    /** How long it took, in seconds. Without it the time is measured. */
    duration?: number;
    /** In place of the built-in heading. */
    title?: React.ReactNode;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

export const Reasoning = React.forwardRef<HTMLDivElement, ReasoningProps>((_props, _ref) => null);

Reasoning.displayName = 'Reasoning';
