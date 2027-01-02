'use client';

import React from 'react';
import type { Messages } from '../shared/messages.js';

export interface SourceItem {
    /** The number the text points at it with. */
    id: string;
    title?: string;
    /** Without a safe address it is shown, but leads nowhere. */
    url?: string;
    description?: string;
    /** In place of the number, such as the sign of a website. Nothing is loaded by itself. */
    icon?: React.ReactNode;
}

export interface SourcesProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
    sources: readonly SourceItem[];
    /** In place of the built-in heading. */
    title?: React.ReactNode;
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

export const Sources = React.forwardRef<HTMLDivElement, SourcesProps>((_props, _ref) => null);

Sources.displayName = 'Sources';
