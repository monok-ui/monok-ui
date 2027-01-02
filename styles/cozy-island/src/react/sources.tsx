'use client';

import { hostOf, safeUrl } from '@monok-ui/ai';
import { BookOpenIcon, ChevronDownIcon } from 'lucide-react';
import React, { useId } from 'react';
import type { Messages } from '../shared/messages.js';
import { classNames } from './internal/class-names.js';
import { Fold } from './internal/fold.js';
import { useMessages } from './internal/messages.js';
import { useControllable } from './internal/use-controllable.js';

export interface SourceItem {
    /** The number the text points at it with. */
    id: string;
    /** Its name. Without one, its address is shown. */
    title?: string;
    /** Without a safe address it is shown, but leads nowhere. */
    url?: string;
    /** A sentence about it. */
    description?: string;
    /** In place of the number, such as the sign of a website. Nothing is loaded by itself. */
    icon?: React.ReactNode;
}

export interface SourcesProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
    /** The sources, in the order they are shown. */
    sources: readonly SourceItem[];
    /** In place of the built-in heading. */
    title?: React.ReactNode;
    /** Whether it is open, when controlled. */
    open?: boolean;
    /** Whether it is open at first. */
    defaultOpen?: boolean;
    /** Called with the new state when the reader opens or closes it. */
    onOpenChange?: (open: boolean) => void;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

/** References behind an answer, folded under a count heading as small sheets. */
export const Sources = React.forwardRef<HTMLDivElement, SourcesProps>(
    ({ sources, title, open, defaultOpen, onOpenChange, messages, className, ...rest }, ref) => {
        const t = useMessages(messages);
        const [isOpen, setOpen] = useControllable<boolean>(open, defaultOpen ?? false, onOpenChange);
        const panelId = `mk-island-sources-${useId().replace(/:/g, '')}`;

        if (sources.length === 0) return null;

        return (
            <div
                ref={ref}
                className={classNames('mk-island mk-island-sources', className)}
                data-open={isOpen ? '' : undefined}
                {...rest}
            >
                <button
                    type="button"
                    className="mk-island-sources-head"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(!isOpen)}
                >
                    <BookOpenIcon className="mk-island-sources-icon" size={16} aria-hidden />
                    <span className="mk-island-sources-label">{title ?? t.sources(sources.length)}</span>
                    <ChevronDownIcon className="mk-island-sources-chevron" size={16} aria-hidden />
                </button>
                <Fold id={panelId} open={isOpen} className="mk-island-sources-fold">
                    <ul className="mk-island-sources-list">
                        {sources.map((source, index) => {
                            const href = source.url ? safeUrl(source.url) : null;
                            const host = href ? hostOf(href) : undefined;
                            const label = source.title || host || source.id;
                            const inner = (
                                <>
                                    <span className="mk-island-sources-head-row">
                                        {source.icon ? (
                                            <span className="mk-island-sources-custom-icon" aria-hidden>
                                                {source.icon}
                                            </span>
                                        ) : (
                                            <span className="mk-island-sources-badge">
                                                {source.id}
                                            </span>
                                        )}
                                        <span className="mk-island-sources-meta">
                                            <span className="mk-island-sources-title">{label}</span>
                                            {host && source.title && <span className="mk-island-sources-host">{host}</span>}
                                        </span>
                                    </span>
                                    {source.description && (
                                        <span className="mk-island-sources-description">{source.description}</span>
                                    )}
                                </>
                            );

                            return (
                                <li key={`${source.id}-${index}`} className="mk-island-sources-item">
                                    {href ? (
                                        <a
                                            className="mk-island-sources-card"
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            {inner}
                                        </a>
                                    ) : (
                                        <div className="mk-island-sources-card">{inner}</div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </Fold>
            </div>
        );
    }
);

Sources.displayName = 'Sources';
