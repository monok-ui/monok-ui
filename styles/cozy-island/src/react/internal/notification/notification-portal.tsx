'use client';

// ============================================
// Notification imperative API + internal store + container
// Usage: Notification.success({ message: '...', description: '...' })
// Split as .tsx because it contains both JSX (container rendering) and TS (imperative API).
// ============================================

import React, { useCallback, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { useIsomorphicLayoutEffect } from '../layout-effect.js';
import { createRoot, type Root } from 'react-dom/client';
import { PortalThemeContext, globalTokens, usePortalScope } from '../theme-context.js';
import { NotificationView } from './notification.js';
import type { NotificationConfig, NotificationItem, NotificationPosition, NotificationType } from './types.js';

const DEFAULT_DURATION = 4.5;

const POSITION_PLACEMENT: Record<NotificationPosition, 'top' | 'bottom'> = {
    top: 'top',
    topLeft: 'top',
    topRight: 'top',
    bottom: 'bottom',
    bottomLeft: 'bottom',
    bottomRight: 'bottom',
};

const POSITION_GROUPS: NotificationPosition[] = ['top', 'topLeft', 'topRight', 'bottom', 'bottomLeft', 'bottomRight'];

/**
 * Imperative Notification static API.
 *
 * - `Notification.open(config)` / `Notification.success(config)` / `.info(config)` / `.warning(config)` / `.error(config)`
 * - `config` can be a string (message only) or a full config object.
 * - `Notification.destroy()` closes all notifications; `Notification.destroy(key)` closes the one matching `key`.
 * - Default position: `top` (top center).
 * - Default `duration: 4.5` seconds; pass `0` to disable auto-close.
 * - Re-calling with the same explicit `key` updates the existing notification instead of adding a new one.
 */
export interface NotificationStatic {
    (config: NotificationConfig | string): void;
    open: (config: NotificationConfig | string) => void;
    success: (config: NotificationConfig | string) => void;
    info: (config: NotificationConfig | string) => void;
    warning: (config: NotificationConfig | string) => void;
    error: (config: NotificationConfig | string) => void;
    destroy: (key?: string) => void;
}

let counter = 0;
const buildItem = (config: NotificationConfig | string, type: NotificationType): NotificationItem => {
    const normalized: NotificationConfig = typeof config === 'string' ? { message: config } : { ...config };
    const position: NotificationPosition = normalized.position ?? 'top';
    counter += 1;
    return {
        ...normalized,
        type,
        key: normalized.key ?? `mk-island-notification-${Date.now()}-${counter}`,
        position,
        placement: POSITION_PLACEMENT[position],
        duration: normalized.duration ?? DEFAULT_DURATION,
        createdAt: Date.now(),
    };
};

function createStore(ensureMounted?: () => void) {
    let storeItems: NotificationItem[] = [];
    const listeners = new Set<() => void>();
    const subscribe = (listener: () => void) => {
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    };
    const remove = (item: NotificationItem) => {
        // A same-key replacement writes to the store first; the old view's effect may not have cleared its timer yet.
        if (!storeItems.includes(item)) return;
        storeItems = storeItems.filter((entry) => entry !== item);
        listeners.forEach((listener) => listener());
        item.onClose?.();
    };
    const open = (config: NotificationConfig | string, type: NotificationType = 'info'): void => {
        if (typeof document === 'undefined') return;
        const item = buildItem(config, type);

        // When an explicit key is given, replace the existing notification if found; otherwise append.
        if (item.key) {
            const idx = storeItems.findIndex((it) => it.key === item.key);
            if (idx !== -1) {
                const next = storeItems.slice();
                next[idx] = item;
                storeItems = next;
                listeners.forEach((l) => l());
                return;
            }
        }

        storeItems = [...storeItems, item];
        listeners.forEach((l) => l());
        ensureMounted?.();
    };

    const destroy = (key?: string): void => {
        let removed: NotificationItem[] = [];
        if (key) {
            removed = storeItems.filter((it) => it.key === key);
            const next = storeItems.filter((it) => it.key !== key);
            if (next.length === storeItems.length) return;
            storeItems = next;
        } else if (storeItems.length === 0) {
            return;
        } else {
            removed = storeItems.slice();
            storeItems = [];
        }
        listeners.forEach((l) => l());
        // Match the close contract of clicking close or timing out: `onClose` must run synchronously on every path.
        // Callers often set dismissed/abort flags inside `onClose` (see the upload progress scenario);
        // skipping `onClose` in `destroy` would miss that signal and let a later same-key `open` resurrect it.
        removed.forEach((it) => it.onClose?.());
    };

    const notificationApi = ((config: NotificationConfig | string) => open(config, 'info')) as NotificationStatic;
    notificationApi.open = (config) => open(config, 'info');
    notificationApi.success = (config) => open(config, 'success');
    notificationApi.info = (config) => open(config, 'info');
    notificationApi.warning = (config) => open(config, 'warning');
    notificationApi.error = (config) => open(config, 'error');
    notificationApi.destroy = destroy;

    return { open, api: notificationApi, subscribe, getSnapshot: () => storeItems, remove };
}
type Store = ReturnType<typeof createStore>;
const NotificationEntry: React.FC<{ item: NotificationItem; store: Store }> = ({ item, store }) => {
    const handleRemove = useCallback(() => store.remove(item), [item, store]);
    return <NotificationView item={item} onRemove={handleRemove} />;
};

// Keep only one fixed container per position. Each holder inserts notifications via Portal to preserve its own context and key space.
let host: HTMLDivElement | undefined;
const stacks = new Map<NotificationPosition, { node: HTMLDivElement; users: number }>();

const NotificationStack: React.FC<React.PropsWithChildren<{ position: NotificationPosition }>> = ({
    position,
    children,
}) => {
    const [container, setContainer] = useState<HTMLDivElement | null>(null);
    useIsomorphicLayoutEffect(() => {
        if (!host) {
            host = document.createElement('div');
            // Stays within reach while a dialog is open.
            host.dataset.mkOverlayExempt = '';
            host.className = 'mk-island-notification-root';
            document.body.appendChild(host);
        }
        let stack = stacks.get(position);
        if (!stack) {
            const node = document.createElement('div');
            node.className = `mk-island-notification-position-${position.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`;
            node.dataset.position = position;
            host.appendChild(node);
            stack = { node, users: 0 };
            stacks.set(position, stack);
        }
        stack.users++;
        setContainer(stack.node);
        return () => {
            if (--stack.users > 0) return;
            stack.node.remove();
            stacks.delete(position);
            if (!stacks.size) {
                host?.remove();
                host = undefined;
            }
        };
    }, [position]);
    return container && createPortal(children, container);
};

const NotificationContainer: React.FC<{ store: Store }> = ({ store }) => {
    const list = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
    const placeRef = useRef<HTMLSpanElement>(null);
    const scope = usePortalScope(placeRef, list.length > 0);
    return (
        <PortalThemeContext.Provider value={store === shared ? { style: globalTokens.current } : scope}>
            <span ref={placeRef} hidden />
            {POSITION_GROUPS.map((position) => {
                const groupItems = list.filter((it) => it.position === position);
                if (groupItems.length === 0) return null;
                return (
                    <NotificationStack key={position} position={position}>
                        {groupItems.map((it) => (
                            <NotificationEntry key={it.key} item={it} store={store} />
                        ))}
                    </NotificationStack>
                );
            })}
        </PortalThemeContext.Provider>
    );
};

let root: Root | null = null;
const shared = createStore(() => {
    if (root) return;
    root = createRoot(document.createDocumentFragment());
    root.render(<NotificationContainer store={shared} />);
});

function useNotification(): readonly [NotificationStatic, React.ReactElement] {
    const [store] = useState(() => createStore());
    return [store.api, <NotificationContainer store={store} />];
}

export const Notification = shared.api;
const notificationOpen = shared.open;
const notificationDestroy = shared.api.destroy;
// eslint-disable-next-line react-refresh/only-export-components
export { useNotification, notificationOpen, notificationDestroy };
export const NOTIFICATION_DEFAULT_DURATION = DEFAULT_DURATION;
