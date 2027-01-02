'use client';

// ============================================
// Notification single-item view
// All 4 types share the same class names; `.type-*` sets the left accent bar and icon background.
// Enter/exit animation direction is determined by `placement` (top/bottom).
// ============================================

import React, { useContext, useEffect, useState } from 'react';
import { isImeComposing } from '@monok-ui/dom/normalize';
import { CheckIcon, InfoIcon, TriangleAlertIcon, XIcon } from 'lucide-react';
import { classNames } from '../class-names.js';
import { useMessages } from '../messages.js';
import { PortalThemeContext } from '../theme-context.js';
import type { NotificationItem } from './types.js';

const ENTER_MS = 250;
const LEAVE_MS = 250;

export interface NotificationViewProps {
    item: NotificationItem;
    onRemove: (key: string) => void;
}

// Default inline SVG icons for the 4 types; inherit the `.icon` container color via `currentColor`.
const DEFAULT_ICONS: Record<NotificationItem['type'], React.ReactNode> = {
    success: (
        <CheckIcon size="1em" strokeWidth={3} aria-hidden />
    ),
    info: (
        <InfoIcon size="1em" strokeWidth={2.5} aria-hidden />
    ),
    warning: (
        <TriangleAlertIcon size="1em" strokeWidth={2.5} aria-hidden />
    ),
    error: (
        <XIcon size="1em" strokeWidth={3} aria-hidden />
    ),
};

export const NotificationView: React.FC<NotificationViewProps> = ({ item, onRemove }) => {
    const scope = useContext(PortalThemeContext);
    const t = useMessages(item.messages);
    // Updates with the same key keep the view mounted but replace `item`. A leaving state from the old item must not carry over to the new one.
    const [closingItem, setClosingItem] = useState<NotificationItem | null>(null);
    const leaving = closingItem === item;

    useEffect(() => {
        if (leaving || !item.duration || item.duration <= 0) return;
        const timer = window.setTimeout(() => setClosingItem(item), item.duration * 1000);
        return () => window.clearTimeout(timer);
    }, [item, leaving]);

    useEffect(() => {
        if (!leaving) return;
        const timer = window.setTimeout(() => onRemove(item.key), LEAVE_MS);
        return () => window.clearTimeout(timer);
    }, [item, leaving, onRemove]);

    const handleCloseClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        e.stopPropagation();
        setClosingItem(item);
    };

    const handleClick = () => {
        if (item.onClick) item.onClick();
    };

    const cls = classNames(
        'mk-island mk-island-notification',
        `mk-island-notification-type-${item.type}`,
        `mk-island-notification-placement-${item.placement}`,
        leaving && 'mk-island-notification-leaving',
        !!item.onClick && 'mk-island-notification-clickable',
        item.className
    );

    const iconNode = item.icon ?? DEFAULT_ICONS[item.type];

    return (
        <div
            {...scope}
            className={cls}
            style={scope.style ? { ...scope.style, ...item.style } : item.style}
            onClick={handleClick}
            // Imperative notifications insert without moving focus, so a live region must announce them:
            // `assertive` for errors, `polite` otherwise. Clickable notifications keep button semantics.
            role={item.onClick ? 'button' : item.type === 'error' ? 'alert' : 'status'}
            aria-live={item.type === 'error' ? 'assertive' : 'polite'}
            aria-atomic="true"
            tabIndex={item.onClick ? 0 : undefined}
            onKeyDown={(e) => {
                if (item.onClick && !isImeComposing(e) && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    item.onClick();
                }
            }}
            data-notification-key={item.key}
        >
            <div className="mk-island-notification-icon-wrap" aria-hidden>
                {iconNode}
            </div>
            <div className="mk-island-notification-body">
                <div className="mk-island-notification-title">{item.message}</div>
                {item.description !== undefined && item.description !== null && (
                    <div className="mk-island-notification-description">{item.description}</div>
                )}
            </div>
            {item.btn && <div className="mk-island-notification-btn-slot">{item.btn}</div>}
            <button type="button" className="mk-island-notification-close" aria-label={t.close} onClick={handleCloseClick}>
                {item.closeIcon ?? <span aria-hidden><XIcon size={16} strokeWidth={2.5} aria-hidden /></span>}
            </button>
        </div>
    );
};

export const NOTIFICATION_ENTER_MS = ENTER_MS;
export const NOTIFICATION_LEAVE_MS = LEAVE_MS;
