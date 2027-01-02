'use client';

import { isShown, useMergedRef } from '@monok-ui/adapters/react';
import { formatToolValue, needsAttention, type ToolCallStatus } from '@monok-ui/ai';
import {
    BanIcon,
    CheckIcon,
    ChevronDownIcon,
    CircleXIcon,
    LoaderCircleIcon,
    ShieldAlertIcon,
    WrenchIcon,
} from 'lucide-react';
import React, { useEffect, useId, useRef } from 'react';
import type { Messages } from '../shared/messages.js';
import { Button } from './button.js';
import { CodeBlock } from './code-block.js';
import { classNames } from './internal/class-names.js';
import { Fold } from './internal/fold.js';
import { useMessages } from './internal/messages.js';
import { useControllable } from './internal/use-controllable.js';

export interface ToolCallProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
    /** The name of the tool, such as `get_weather`. */
    name: string;
    /** In place of the name, for readers: `Look up the weather`. */
    title?: React.ReactNode;
    /** Where the call is. `approval` asks the reader, `error` shows what went wrong. */
    status: ToolCallStatus;
    /** What the tool gets. Text is shown as it is, anything else as JSON. */
    input?: unknown;
    /** What the tool gave back, shown the same way. */
    output?: unknown;
    /** What went wrong. Shown with the status `error`, also while it is closed. */
    error?: React.ReactNode;
    /** In place of the wrench. */
    icon?: React.ReactNode;
    /** Ask the reader with the status `approval`. Both are needed for the buttons to show. */
    onApprove?: () => void;
    /** Called when the reader does not allow it. */
    onDeny?: () => void;
    /** Whether its input and result are shown. Closed by default. With `approval` the input is always shown: nobody should allow what they cannot see. */
    open?: boolean;
    /** Whether it is open at first. */
    defaultOpen?: boolean;
    /** Called with the new state when the reader opens or closes it. */
    onOpenChange?: (open: boolean) => void;
    /** Shows the result its own way, in place of `output`. */
    children?: React.ReactNode;
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
}

const GUARD_MS = 500;

function statusInfo(status: ToolCallStatus, t: Messages): { label: string; icon: React.ReactNode } {
    switch (status) {
        case 'preparing':
            return { label: t.toolPreparing, icon: <LoaderCircleIcon className="mk-island-tool-call-spin" size={14} aria-hidden /> };
        case 'running':
            return { label: t.toolRunning, icon: <LoaderCircleIcon className="mk-island-tool-call-spin" size={14} aria-hidden /> };
        case 'approval':
            return { label: t.toolApproval, icon: <ShieldAlertIcon size={14} aria-hidden /> };
        case 'done':
            return { label: t.toolDone, icon: <CheckIcon size={14} aria-hidden /> };
        case 'error':
            return { label: t.toolError, icon: <CircleXIcon size={14} aria-hidden /> };
        case 'denied':
            return { label: t.toolDenied, icon: <BanIcon size={14} aria-hidden /> };
    }
}

/** A call of a tool drawn as a luggage ticket with a colored edge band for its state. */
export const ToolCall = React.forwardRef<HTMLDivElement, ToolCallProps>(
    (
        {
            name,
            title,
            status,
            input,
            output,
            error,
            icon,
            onApprove,
            onDeny,
            open,
            defaultOpen,
            onOpenChange,
            children,
            messages,
            className,
            ...rest
        },
        ref
    ) => {
        const t = useMessages(messages);
        const [isOpen, setOpen] = useControllable<boolean>(open, defaultOpen ?? false, onOpenChange);
        const panelId = `mk-island-tool-call-${useId().replace(/:/g, '')}`;

        const rootRef = useRef<HTMLDivElement>(null);
        const mergedRef = useMergedRef(ref, rootRef);
        const headButtonRef = useRef<HTMLButtonElement>(null);
        const lastDecisionAt = useRef(-Infinity);
        const hadApprovalFocus = useRef(false);

        const isApproval = status === 'approval';
        const showApproval = isApproval && onApprove !== undefined && onDeny !== undefined;
        const wasShowingApproval = useRef(showApproval);

        const hasInput = input !== undefined;
        const hasChildren = isShown(children);
        const hasOutput = output !== undefined;
        const hasResult = hasChildren || hasOutput;
        const hasFold = !isApproval && (hasInput || hasResult);
        const showError = status === 'error' && isShown(error);

        const meta = statusInfo(status, t);
        const announcedName = typeof title === 'string' ? title : name;

        // If approval buttons disappear while one had focus, move focus to the heading button or the root.
        useEffect(() => {
            if (wasShowingApproval.current && !showApproval && hadApprovalFocus.current) {
                hadApprovalFocus.current = false;
                if (headButtonRef.current) headButtonRef.current.focus();
                else rootRef.current?.focus();
            }
            if (!showApproval) hadApprovalFocus.current = false;
            wasShowingApproval.current = showApproval;
        }, [showApproval]);

        const decide = (action: (() => void) | undefined) => {
            const now = Date.now();
            if (now - lastDecisionAt.current < GUARD_MS) return;
            lastDecisionAt.current = now;
            action?.();
        };

        const renderInput = () => (
            <div className="mk-island-tool-call-section">
                <div className="mk-island-tool-call-section-label">{t.toolInput}</div>
                <CodeBlock
                    code={formatToolValue(input)}
                    language={typeof input === 'string' ? '' : 'json'}
                    messages={t}
                    style={{ maxHeight: 260 }}
                />
            </div>
        );

        const headingContent = (
            <>
                <span className="mk-island-tool-call-icon" aria-hidden>
                    {icon ?? <WrenchIcon size={16} aria-hidden />}
                </span>
                <span className={classNames('mk-island-tool-call-name', title == null && 'mk-island-tool-call-mono')}>
                    {title ?? name}
                </span>
                <span className="mk-island-tool-call-status">
                    {meta.icon}
                    <span>{meta.label}</span>
                </span>
                {hasFold && <ChevronDownIcon className="mk-island-tool-call-chevron" size={16} aria-hidden />}
            </>
        );

        return (
            <div
                ref={mergedRef}
                tabIndex={-1}
                className={classNames('mk-island mk-island-tool-call', className)}
                data-status={status}
                data-open={hasFold && isOpen ? '' : undefined}
                {...rest}
            >
                <span role="status" className="mk-island-unseen">
                    {needsAttention(status) ? `${announcedName}: ${meta.label}` : ''}
                </span>
                <div className="mk-island-tool-call-ticket">
                    {hasFold ? (
                        <button
                            ref={headButtonRef}
                            type="button"
                            className="mk-island-tool-call-head"
                            aria-expanded={isOpen}
                            aria-controls={panelId}
                            onClick={() => setOpen(!isOpen)}
                        >
                            {headingContent}
                        </button>
                    ) : (
                        <div className="mk-island-tool-call-head">{headingContent}</div>
                    )}
                    {isApproval && (hasInput || showApproval) && (
                        <div className="mk-island-tool-call-panel">
                            {hasInput && renderInput()}
                            {showApproval && (
                                <div
                                    className="mk-island-tool-call-actions"
                                    onFocus={() => {
                                        hadApprovalFocus.current = true;
                                    }}
                                    onBlur={(event) => {
                                        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                                            hadApprovalFocus.current = false;
                                        }
                                    }}
                                >
                                    <Button size="small" type="primary" onClick={() => decide(onApprove)}>
                                        {t.allow}
                                    </Button>
                                    <Button size="small" onClick={() => decide(onDeny)}>
                                        {t.deny}
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                    {showError && (
                        <div className="mk-island-tool-call-error">
                            <CircleXIcon size={16} aria-hidden />
                            <span>{error}</span>
                        </div>
                    )}
                    {hasFold && (
                        <Fold id={panelId} open={isOpen} className="mk-island-tool-call-fold">
                            <div className="mk-island-tool-call-panel">
                                {hasInput && renderInput()}
                                {hasResult && (
                                    <div className="mk-island-tool-call-section">
                                        <div className="mk-island-tool-call-section-label">{t.toolOutput}</div>
                                        {hasChildren ? (
                                            <div className="mk-island-tool-call-result">{children}</div>
                                        ) : (
                                            <CodeBlock
                                                code={formatToolValue(output)}
                                                language={typeof output === 'string' ? '' : 'json'}
                                                messages={t}
                                                style={{ maxHeight: 260 }}
                                            />
                                        )}
                                    </div>
                                )}
                            </div>
                        </Fold>
                    )}
                </div>
            </div>
        );
    }
);

ToolCall.displayName = 'ToolCall';
