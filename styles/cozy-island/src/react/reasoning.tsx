'use client';

import { isShown } from '@monok-ui/adapters/react';
import { useReasoning } from '@monok-ui/ai/react';
import { ChevronDownIcon, LightbulbIcon } from 'lucide-react';
import React, { useId } from 'react';
import type { Messages } from '../shared/messages.js';
import { classNames } from './internal/class-names.js';
import { Fold } from './internal/fold.js';
import { useMessages } from './internal/messages.js';

export interface ReasoningProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** What the model thought: text or a Markdown. */
    children?: React.ReactNode;
    /** It is thinking right now. */
    streaming?: boolean;
    /** Whether it is open, when controlled. */
    open?: boolean;
    /** Whether it is open at first. Without it, that depends on `streaming`. */
    defaultOpen?: boolean;
    /** Called with the new state when it opens or closes, also when it closes by itself. */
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

/** A thought on scrap paper, folded away once the model is done. */
export const Reasoning = React.forwardRef<HTMLDivElement, ReasoningProps>(
    ({ children, streaming, open, defaultOpen, onOpenChange, auto, duration, title, messages, className, ...rest }, ref) => {
        const t = useMessages(messages);
        const state = useReasoning({ streaming, open, defaultOpen, auto, duration, onOpenChange });
        const panelId = `mk-island-reasoning-${useId().replace(/:/g, '')}`;
        const hasBody = isShown(children);
        const heading = title ?? (state.streaming ? t.thinking : state.seconds !== null ? t.thoughtFor(state.seconds) : t.thought);

        return (
            <div
                ref={ref}
                className={classNames('mk-island mk-island-reasoning', className)}
                data-streaming={state.streaming ? '' : undefined}
                data-open={hasBody && state.open ? '' : undefined}
                {...rest}
            >
                {hasBody ? (
                    <>
                        <button
                            type="button"
                            className="mk-island-reasoning-head"
                            aria-expanded={state.open}
                            aria-controls={panelId}
                            onClick={state.toggle}
                        >
                            <LightbulbIcon className="mk-island-reasoning-bulb" size={16} aria-hidden />
                            <span className="mk-island-reasoning-label">{heading}</span>
                            <ChevronDownIcon className="mk-island-reasoning-chevron" size={16} aria-hidden />
                        </button>
                        <Fold id={panelId} open={state.open} className="mk-island-reasoning-fold">
                            <div className="mk-island-reasoning-body">{children}</div>
                        </Fold>
                    </>
                ) : (
                    <div className="mk-island-reasoning-head">
                        <LightbulbIcon className="mk-island-reasoning-bulb" size={16} aria-hidden />
                        <span className="mk-island-reasoning-label">{heading}</span>
                    </div>
                )}
            </div>
        );
    }
);

Reasoning.displayName = 'Reasoning';
