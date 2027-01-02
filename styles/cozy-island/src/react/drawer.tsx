'use client';

import { usePortalScope } from './internal/theme-context.js';
import React, { useEffect, useCallback, useId, useRef } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { XIcon } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Cursor } from './cursor.js';
import { DialogContext, useDialog } from './internal/use-dialog.js';
import { useIsomorphicLayoutEffect } from './internal/layout-effect.js';
import { usePortalTarget } from './internal/use-portal-target.js';

export type DrawerPlacement = 'left' | 'right' | 'top' | 'bottom';

export interface DrawerProps {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Whether the drawer is visible. */
    open: boolean;
    /** Drawer title. */
    title?: React.ReactNode;
    /** Side the drawer opens from. Defaults to `'right'`. */
    placement?: DrawerPlacement;
    /** Width when placement is `left` or `right`. Defaults to 378. */
    width?: number | string;
    /** Height when placement is `top` or `bottom`. Defaults to 300. */
    height?: number | string;
    /** Whether clicking the mask closes the drawer. Defaults to true. */
    maskClosable?: boolean;
    /** Whether to scale down the background for a depth effect. Defaults to true. */
    pushBackground?: boolean;
    /** Footer content. Pass `null` or omit to hide the footer. */
    footer?: React.ReactNode | null;
    /** Called when the drawer closes. */
    onClose?: () => void;
    /** Drawer body content. */
    children?: React.ReactNode;
    /** Custom class name. */
    className?: string;
    /** Custom inline styles for the mask. */
    maskStyle?: React.CSSProperties;
}

type BackgroundState = {
    holders: number;
    frame: number;
    original: Pick<CSSStyleDeclaration, 'transform' | 'borderRadius' | 'overflow' | 'transition' | 'willChange'>;
};

// Drawers can close in any order. Release the snapshot only after restoring transition so a quick reopen does not capture temporary transition styles.
const backgrounds = new WeakMap<HTMLElement, BackgroundState>();

function pushElement(el: HTMLElement) {
    const style = el.style;
    let state = backgrounds.get(el);
    if (!state) {
        const { transform, borderRadius, overflow, transition, willChange } = style;
        state = { holders: 0, frame: 0, original: { transform, borderRadius, overflow, transition, willChange } };
        backgrounds.set(el, state);
    } else if (state.holders === 0) {
        cancelAnimationFrame(state.frame);
    }
    state.holders++;
    if (state.holders > 1) return;

    style.transition = 'transform 0.36s cubic-bezier(0.2, 0, 0.2, 1), border-radius 0.36s ease';
    // Blurring the background forces large areas to re-rasterize, causing jank on first open.
    style.willChange = 'transform';
    state.frame = requestAnimationFrame(() => {
        style.transform = 'scale(0.94)';
        style.borderRadius = '14px';
        style.overflow = 'hidden';
    });
}

function releaseElement(el: HTMLElement) {
    const state = backgrounds.get(el);
    if (!state) return;
    state.holders--;
    if (state.holders > 0) return;
    cancelAnimationFrame(state.frame);
    const { transform, borderRadius, overflow, transition, willChange } = state.original;
    Object.assign(el.style, { transform, borderRadius, overflow });
    // Let the browser restore transform using the push-back transition, then restore the original transition on the next frame.
    state.frame = requestAnimationFrame(() => {
        Object.assign(el.style, { transition, willChange });
        backgrounds.delete(el);
    });
}

/**
 * Drawer with a recessed-depth background effect.
 *
 * The drawer stays mounted in the DOM (following the recessed-depth drawer structure in index.html):
 * - The closed state is defined by the placement class (`transform: translateX/Y(...)`),
 *   and the open state is overridden by `panelOpen` (`transform: none`), so the browser
 *   captures both endpoints reliably and reverses enter/exit transitions automatically.
 * - When closed, `aria-hidden` excludes the drawer from the accessibility tree while keeping
 *   focus behavior compatible.
 * - `inert={!open}` on the mask prevents Tab from entering the drawer while closed.
 */
export const Drawer: React.FC<DrawerProps> = ({
    messages,
    open,
    title,
    placement = 'right',
    width = 378,
    height = 300,
    maskClosable = true,
    pushBackground = true,
    footer,
    onClose,
    children,
    className,
    maskStyle,
}) => {
    const t = useMessages(messages);
    const target = usePortalTarget();
    const active = open && target !== null;
    const { dialogRef, depth, ownsPress } = useDialog(active, onClose);
    const placeRef = useRef<HTMLSpanElement>(null);
    const portalRef = useRef<HTMLDivElement>(null);
    const portalScope = usePortalScope(placeRef, active);

    // Dialogs share one z-index, so the one opened last has to come last. A drawer is there before it
    // opens: with another dialog behind it in the page, it moves to the end, and slides in from there.
    useIsomorphicLayoutEffect(() => {
        const portal = portalRef.current;
        const panel = dialogRef.current;
        if (!active || !portal || !panel) return;
        const openDialog = '[aria-modal="true"]:not([aria-hidden="true"])';
        let next = portal.nextElementSibling;
        while (next && !next.matches(openDialog) && !next.querySelector(openDialog)) next = next.nextElementSibling;
        if (!next) return;
        document.body.append(portal);
        panel.classList.remove('mk-island-drawer-panel-open');
        panel.getBoundingClientRect();
        panel.classList.add('mk-island-drawer-panel-open');
    }, [active, dialogRef]);

    useEffect(() => {
        if (!active || !pushBackground) return;
        if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

        const candidates = Array.from(document.body.children).filter((el): el is HTMLElement => {
            if (!(el instanceof HTMLElement)) return false;
            // Skip script, style, and noscript elements.
            const tag = el.tagName;
            if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT') return false;
            // Skip elements explicitly marked to be ignored.
            if (el.hasAttribute('data-mk-island-drawer-ignore')) return false;
            // What holds a dialog or notifications is not fixed itself, but a transform on it would move what is fixed inside.
            if (el.hasAttribute('data-mk-overlay-exempt') || el.querySelector('[aria-modal="true"]')) return false;
            // Skip fixed elements (masks, panels, and other portals are fixed and excluded automatically).
            return getComputedStyle(el).position !== 'fixed';
        });

        candidates.forEach(pushElement);
        return () => candidates.forEach(releaseElement);
    }, [active, pushBackground]);

    const handleMaskClick = () => {
        if (maskClosable && ownsPress()) onClose?.();
    };

    const handleContentClick = useCallback((e: React.MouseEvent) => {
        e.stopPropagation();
    }, []);

    const idPrefix = `mk-island-drawer-${useId().replace(/:/g, '')}`;
    const titleId = `${idPrefix}-title`;
    // Keep the DOM mounted after closing: the placement class defines the closed state (`transform: translateX/Y(...)`)
    // and `.panelOpen` overrides it for the open state (`transform: none`), so CSS transitions reverse automatically.
    // While closed, `inert` and `aria-hidden` exclude the drawer from the accessibility tree and Tab order.
    // The `inert` attribute format varies by React version:
    //   - React 18 accepts only a string (boolean true is dropped with a "non-boolean attribute" warning);
    //   - React 19 expects a boolean (an empty string is treated as false and warns).
    const inertValue = Number.parseInt(React.version, 10) >= 19 ? true : '';
    const inertProps = !open ? ({ inert: inertValue } as unknown as React.HTMLAttributes<HTMLDivElement>) : {};

    const panelClass = [
        'mk-island-drawer-panel',
        placement === 'left' && 'mk-island-drawer-panel-left',
        placement === 'right' && 'mk-island-drawer-panel-right',
        placement === 'top' && 'mk-island-drawer-panel-top',
        placement === 'bottom' && 'mk-island-drawer-panel-bottom',
        open && 'mk-island-drawer-panel-open',
        className,
    ]
        .filter(Boolean)
        .join(' ');

    const panelStyle: React.CSSProperties = {};
    if (placement === 'left' || placement === 'right') {
        panelStyle.width = typeof width === 'number' ? `${width}px` : width;
    } else {
        panelStyle.height = typeof height === 'number' ? `${height}px` : height;
    }

    const drawerContent = (
        <div {...portalScope} ref={portalRef} className="mk-island">
            <Cursor>
                <div
                    className={['mk-island-drawer-mask', open && 'mk-island-drawer-mask-open'].filter(Boolean).join(' ')}
                    style={maskStyle}
                    onClick={handleMaskClick}
                    aria-hidden={!open}
                    {...inertProps}
                >
                    <div
                        ref={dialogRef}
                        className={panelClass}
                        style={panelStyle}
                        onClick={handleContentClick}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby={title ? titleId : undefined}
                        aria-hidden={!open}
                        tabIndex={-1}
                    >
                        {title && (
                            <div className="mk-island-drawer-header">
                                <div className="mk-island-drawer-title" id={titleId}>
                                    {title}
                                </div>
                                <button type="button" className="mk-island-drawer-close" onClick={onClose} aria-label={t.close}>
                                    <XIcon size={16} strokeWidth={2.5} aria-hidden />
                                </button>
                            </div>
                        )}
                        <div className="mk-island-drawer-body">{children}</div>
                        {footer && <div className="mk-island-drawer-footer">{footer}</div>}
                    </div>
                </div>
            </Cursor>
        </div>
    );

    return (
        <>
            <span ref={placeRef} hidden />
            {target && createPortal(<DialogContext.Provider value={depth}>{drawerContent}</DialogContext.Provider>, target)}
        </>
    );
};

Drawer.displayName = 'Drawer';
