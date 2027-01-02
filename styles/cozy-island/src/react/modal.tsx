'use client';

import { usePortalScope } from './internal/theme-context.js';
import { BlobClip } from './internal/blob.js';
import React, { useEffect, useCallback, useRef, useState, useId } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { createPortal } from 'react-dom';
import { Button } from './button.js';
import { Cursor } from './cursor.js';
import { Typewriter } from './typewriter.js';
import { DialogContext, useDialog } from './internal/use-dialog.js';
import { usePortalTarget } from './internal/use-portal-target.js';

export type ModalVariant = 'default' | 'blob';

export interface ModalProps {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Whether the modal is visible. */
    open: boolean;
    /** Modal variant: `default` uses a rounded rectangle, `blob` a hand-cut shape. Defaults to `blob`. */
    variant?: ModalVariant;
    /** Modal title. */
    title?: React.ReactNode;
    /** Modal width. */
    width?: number | string;
    /** Whether clicking the mask closes the modal. */
    maskClosable?: boolean;
    /** Footer button area. */
    footer?: React.ReactNode | null;
    /** Called when the modal closes. */
    onClose?: () => void;
    /** Called when the confirm button is clicked. */
    onOk?: () => void;
    /** Modal body content. */
    children?: React.ReactNode;
    /** Custom class name. */
    className?: string;
    /** Delay per character for the typewriter effect in ms. Defaults to 80. */
    typeSpeed?: number;
    /** Whether to enable the typewriter effect. Defaults to true. */
    typewriter?: boolean;
    /** Custom inline styles for the mask. */
    maskStyle?: React.CSSProperties;
}

export const Modal: React.FC<ModalProps> = ({
    messages,
    open,
    variant = 'blob',
    title,
    width = 520,
    maskClosable = true,
    footer,
    onClose,
    onOk,
    children,
    className,
    typeSpeed = 80,
    typewriter = true,
    maskStyle,
}) => {
    const t = useMessages(messages);
    const target = usePortalTarget();
    const active = open && target !== null;
    const [playKey, setPlayKey] = useState(0);
    useEffect(() => {
        if (active) setPlayKey((k) => k + 1);
    }, [active]);

    const { dialogRef, depth, ownsPress } = useDialog(active, onClose);
    const placeRef = useRef<HTMLSpanElement>(null);
    const portalScope = usePortalScope(placeRef, active);
    const handleMaskClick = () => {
        if (maskClosable && ownsPress()) onClose?.();
    };

    const handleContentClick = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
    }, []);

    const idPrefix = `mk-island-modal-${useId().replace(/:/g, '')}`;
    const titleId = `${idPrefix}-title`;
    const bodyId = `${idPrefix}-body`;
    const clipId = `${idPrefix}-clip`;

    const defaultFooter = (
        <>
            <Button type="primary" onClick={onClose}>
                {t.cancel}
            </Button>
            <Button type="primary" onClick={onOk}>
                {t.confirm}
            </Button>
        </>
    );

    const modalContent = (
        <Cursor>
            <div
                {...portalScope}
                className="mk-island-modal-mask"
                style={{ ...portalScope.style, ...maskStyle }}
                onClick={handleMaskClick}
            >
                <div
                    ref={dialogRef}
                    className={['mk-island mk-island-modal', variant === 'blob' && 'mk-island-modal-blob', className]
                        .filter(Boolean)
                        .join(' ')}
                    style={{ width }}
                    onClick={handleContentClick}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby={title ? titleId : undefined}
                    aria-describedby={bodyId}
                    tabIndex={-1}
                >
                    {variant === 'blob' && <BlobClip id={clipId} />}
                    <div
                        className={['mk-island-modal-clipped', variant === 'blob' && 'mk-island-modal-blob-clipped']
                            .filter(Boolean)
                            .join(' ')}
                        style={variant === 'blob' ? { clipPath: `url(#${clipId})` } : undefined}
                    >
                        {title && (
                            <div className="mk-island-modal-header">
                                {title && (
                                    <div className="mk-island-modal-title" id={titleId}>
                                        {title}
                                    </div>
                                )}
                            </div>
                        )}
                        <div className="mk-island-modal-body" id={bodyId}>
                            {typewriter ? (
                                <Typewriter speed={typeSpeed} trigger={playKey}>
                                    {children}
                                </Typewriter>
                            ) : (
                                children
                            )}
                        </div>
                        {footer !== null && (
                            <div className="mk-island-modal-footer">{footer === undefined ? defaultFooter : footer}</div>
                        )}
                    </div>
                </div>
            </div>
        </Cursor>
    );

    return (
        <>
            <span ref={placeRef} hidden />
            {active && createPortal(<DialogContext.Provider value={depth}>{modalContent}</DialogContext.Provider>, target)}
        </>
    );
};

Modal.displayName = 'Modal';
