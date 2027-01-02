'use client';

import React from 'react';
import type { Messages } from '../shared/messages.js';

export interface Suggestion {
    label: string;
    /** What is sent, when it is more than the label. */
    value?: string;
    description?: string;
    icon?: React.ReactNode;
}

export interface SuggestionsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect' | 'children'> {
    items: readonly (string | Suggestion)[];
    /** Gets the `value`, or the label without one. */
    onSelect: (value: string) => void;
    /** `wrap` (default) sets them side by side, `list` one below the other. */
    layout?: 'wrap' | 'list';
    disabled?: boolean;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

export const Suggestions = React.forwardRef<HTMLDivElement, SuggestionsProps>((_props, _ref) => null);

Suggestions.displayName = 'Suggestions';
