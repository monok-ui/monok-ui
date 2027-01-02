'use client';

import { ArrowRightIcon } from 'lucide-react';
import React from 'react';
import type { Messages } from '../shared/messages.js';
import { classNames } from './internal/class-names.js';
import { useMessages } from './internal/messages.js';

export interface Suggestion {
    /** What is shown, and sent when there is no `value`. */
    label: string;
    /** What is sent, when it is more than the label. */
    value?: string;
    /** A line below the label. */
    description?: string;
    /** Before the label. */
    icon?: React.ReactNode;
}

export interface SuggestionsProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect' | 'children'> {
    /** Texts, or objects when there is more to show. */
    items: readonly (string | Suggestion)[];
    /** Gets the `value`, or the label without one. */
    onSelect: (value: string) => void;
    /** `wrap` (default) sets them side by side, `list` one below the other. */
    layout?: 'wrap' | 'list';
    /** The buttons stay in reach for the keyboard, but do nothing. */
    disabled?: boolean;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

/** Follow-up prompts drawn as raised paper notes that sink when pressed. */
export const Suggestions = React.forwardRef<HTMLDivElement, SuggestionsProps>(
    (
        {
            items,
            onSelect,
            layout = 'wrap',
            disabled = false,
            messages,
            className,
            'aria-label': ariaLabel,
            'aria-labelledby': ariaLabelledBy,
            ...rest
        },
        ref
    ) => {
        const t = useMessages(messages);
        const listLabel = ariaLabelledBy ? undefined : (ariaLabel ?? t.suggestions);

        return (
            <div
                ref={ref}
                className={classNames('mk-island mk-island-suggestions', `mk-island-suggestions-${layout}`, className)}
                {...rest}
            >
                <ul
                    className="mk-island-suggestions-items"
                    aria-label={listLabel}
                    aria-labelledby={ariaLabelledBy}
                >
                    {items.map((entry, index) => {
                        const item = typeof entry === 'string' ? { label: entry } : entry;
                        return (
                            <li key={`${item.value ?? item.label}-${index}`} className="mk-island-suggestions-entry">
                                <button
                                    type="button"
                                    className="mk-island-suggestions-item"
                                    aria-disabled={disabled || undefined}
                                    onClick={() => {
                                        if (!disabled) onSelect(item.value ?? item.label);
                                    }}
                                >
                                    {item.icon && (
                                        <span className="mk-island-suggestions-icon" aria-hidden>
                                            {item.icon}
                                        </span>
                                    )}
                                    <span className="mk-island-suggestions-text">
                                        <span className="mk-island-suggestions-label">{item.label}</span>
                                        {item.description && (
                                            <span className="mk-island-suggestions-description">{item.description}</span>
                                        )}
                                    </span>
                                    {layout === 'list' && (
                                        <ArrowRightIcon className="mk-island-suggestions-arrow" size={16} aria-hidden />
                                    )}
                                </button>
                            </li>
                        );
                    })}
                </ul>
            </div>
        );
    }
);

Suggestions.displayName = 'Suggestions';
