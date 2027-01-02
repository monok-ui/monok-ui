'use client';

import React, { useState, useId } from 'react';
import { FishIcon, MinusIcon, PlusIcon } from 'lucide-react';

export interface CollapseProps {
    /** Question heading. */
    question: React.ReactNode;
    /** Answer content. */
    answer: React.ReactNode;
    /** Whether the item is expanded by default. */
    defaultExpanded?: boolean;
    /** Whether the item is disabled. */
    disabled?: boolean;
    /** Custom class name. */
    className?: string;
    /** Custom inline styles. */
    style?: React.CSSProperties;
}

export const Collapse: React.FC<CollapseProps> = ({
    question,
    answer,
    defaultExpanded = false,
    disabled = false,
    className,
    style,
}) => {
    const [expanded, setExpanded] = useState(defaultExpanded);

    const idPrefix = `mk-island-collapse-${useId().replace(/:/g, '')}`;
    const headerId = `${idPrefix}-header`;
    const panelId = `${idPrefix}-panel`;

    const handleClick = () => {
        if (!disabled) {
            setExpanded(!expanded);
        }
    };

    const cls = ['mk-island mk-island-collapse-faq-card', expanded && 'mk-island-collapse-expanded', disabled && 'mk-island-collapse-disabled', className]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={cls} style={style}>
            <button
                type="button"
                id={headerId}
                className="mk-island-collapse-question-header"
                onClick={handleClick}
                disabled={disabled}
                aria-expanded={expanded}
                aria-controls={panelId}
            >
                <span className="mk-island-collapse-question-icon" aria-hidden>
                    {expanded ? <MinusIcon size={16} strokeWidth={3} /> : <PlusIcon size={16} strokeWidth={3} />}
                </span>
                <span className="mk-island-collapse-question-text">{question}</span>
                <span className="mk-island-collapse-sign" aria-hidden>
                    <FishIcon color="var(--mk-island-icon-color)" size={20} />
                </span>
            </button>
            <div className="mk-island-collapse-answer-wrapper" id={panelId} role="region" aria-labelledby={headerId}>
                <div className="mk-island-collapse-answer-content">{answer}</div>
            </div>
        </div>
    );
};

Collapse.displayName = 'Collapse';
