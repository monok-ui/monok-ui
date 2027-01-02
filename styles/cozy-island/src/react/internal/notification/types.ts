// ============================================
// Notification type definitions
// Imperative API: Notification.success / error / warning / info / open / destroy
// 6 positions: top / topLeft / topRight / bottom / bottomLeft / bottomRight
// 4 types: success / info / warning / error
// ============================================

import type { Messages } from '../../../shared/messages.js';
import type { ReactNode } from 'react';

export type NotificationType = 'success' | 'info' | 'warning' | 'error';

export type NotificationPosition = 'top' | 'topLeft' | 'topRight' | 'bottom' | 'bottomLeft' | 'bottomRight';

export type NotificationPlacement = 'top' | 'bottom';

export interface NotificationConfig {
    /** Replaces built-in text of the notification. */
    messages?: Partial<Messages>;
    /** Notification title (required). */
    message: ReactNode;
    /** Notification description or body content. */
    description?: ReactNode;
    /** Auto-close delay in seconds. Defaults to 4.5; pass `0` to disable auto-close. */
    duration?: number;
    /** Position on screen. Defaults to `'top'` (top center). */
    position?: NotificationPosition;
    /** Notification type. */
    type?: NotificationType;
    /** Custom icon (overrides the default icon for `type`). */
    icon?: ReactNode;
    /** Custom action element rendered to the left of the close button. */
    btn?: ReactNode;
    /** Unique key; calling `open` again with the same key updates the existing notification instead of adding a new one. */
    key?: string;
    /** Called when the notification closes. */
    onClose?: () => void;
    /** Called when the notification body is clicked. */
    onClick?: () => void;
    /** Custom close icon. */
    closeIcon?: ReactNode;
    /** Custom CSS class name. */
    className?: string;
    /** Custom inline styles. */
    style?: React.CSSProperties;
}

export interface NotificationItem extends NotificationConfig {
    /** Runtime unique key. */
    key: string;
    /** Resolved type (with fallback applied). */
    type: NotificationType;
    /** Resolved position (with fallback applied). */
    position: NotificationPosition;
    /** Placement derived from `position` (used for exit animation direction). */
    placement: NotificationPlacement;
    /** Creation timestamp. */
    createdAt: number;
}
