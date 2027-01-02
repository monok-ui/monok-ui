'use client';

import type { ToolCallStatus } from '@monok-ui/ai';
import React from 'react';
import type { Messages } from '../shared/messages.js';

export interface ToolCallProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** The name of the tool, such as `get_weather`. */
    name: string;
    /** In place of the name, for readers: `Look up the weather`. */
    title?: React.ReactNode;
    status: ToolCallStatus;
    input?: unknown;
    output?: unknown;
    /** What went wrong. Shown with the status `error`, also while it is closed. */
    error?: React.ReactNode;
    icon?: React.ReactNode;
    /** Ask the reader with the status `approval`. Both are needed for the buttons to show. */
    onApprove?: () => void;
    onDeny?: () => void;
    /** Whether its input and result are shown. Closed by default. With `approval` the input is always shown: nobody should allow what they cannot see. */
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Shows the result its own way, in place of `output`. */
    children?: React.ReactNode;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

export const ToolCall = React.forwardRef<HTMLDivElement, ToolCallProps>((_props, _ref) => null);

ToolCall.displayName = 'ToolCall';
