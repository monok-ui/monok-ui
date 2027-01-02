'use client';

import { usePortalScope } from './theme-context.js';
import { useLayer } from './use-layer.js';
import { useRef, useState, type FocusEvent, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import { useIsomorphicLayoutEffect } from './layout-effect.js';

/** Below the trigger and in line with its start or its middle, above it, or next to it. */
type Placement = 'start' | 'center' | 'above' | 'side';

function positionPanel(rect: DOMRect, layer: HTMLElement, panel: HTMLElement, placement: Placement, rtl: boolean) {
    const gap = placement === 'above' ? 8 : 6;
    const viewport = window.visualViewport;
    const left = viewport?.offsetLeft ?? 0;
    const top = viewport?.offsetTop ?? 0;
    const width = viewport?.width ?? window.innerWidth;
    const height = viewport?.height ?? window.innerHeight;
    const right = left + width;
    const above = rect.top - top - gap;
    const below = top + height - rect.bottom - gap;
    // The max-height is on the outer wrapper while the content keeps its natural size; otherwise after scrolling, the flip direction would be misjudged from the already-clipped height.
    const panelWidth = panel.offsetWidth;
    const panelHeight = panel.offsetHeight;
    const fitsRight = rect.right + gap + panelWidth <= right;
    const fitsLeft = rect.left - gap - panelWidth >= left;
    const flip = placement === 'above' ? above >= panelHeight || above >= below : below < panelHeight && above > below;
    let maxHeight = Math.max(0, Math.floor(Math.min(height, flip ? above : below)));
    const start = rtl ? rect.right - panelWidth : rect.left;
    let x = placement === 'start' || placement === 'above' ? start : rect.left + (rect.width - panelWidth) / 2;
    let y = flip ? rect.top - gap - Math.min(maxHeight, panelHeight) : rect.bottom + gap;
    if (placement === 'side' && (fitsRight || fitsLeft)) {
        x = fitsRight && !(rtl && fitsLeft) ? rect.right + gap : rect.left - gap - panelWidth;
        const centerY = rect.top + (rect.height - panelHeight) / 2;
        if (centerY >= top && centerY + panelHeight <= top + height) {
            y = centerY;
            maxHeight = height;
        }
    }
    Object.assign(layer.style, {
        left: `${Math.max(left, Math.min(x, right - panelWidth))}px`,
        top: `${Math.max(top, y)}px`,
        maxWidth: `${Math.floor(width)}px`,
        maxHeight: `${maxHeight}px`,
        overflow: panelHeight > maxHeight || panelWidth > width ? 'auto' : 'visible',
    });
}

export function useFloatingPanel(open: boolean, onClose: () => void, placement: Placement = 'start') {
    const triggerRef = useRef<HTMLDivElement>(null);
    const scope = usePortalScope(triggerRef, open);
    const layerRef = useRef<HTMLDivElement>(null);
    const closeRef = useRef(onClose);
    const [container, setContainer] = useState<HTMLElement | null>(null);

    useIsomorphicLayoutEffect(() => {
        closeRef.current = onClose;
    }, [onClose]);

    useIsomorphicLayoutEffect(() => {
        setContainer(open ? document.body : null);
    }, [open]);

    useIsomorphicLayoutEffect(() => {
        const trigger = triggerRef.current;
        const layer = layerRef.current;
        const panel = layer?.firstElementChild;
        if (!open || !container || !trigger || !layer || !(panel instanceof HTMLElement)) return;

        const rtl = getComputedStyle(trigger).direction === 'rtl';
        let rect = trigger.getBoundingClientRect();
        const update = () => {
            rect = trigger.getBoundingClientRect();
            positionPanel(rect, layer, panel, placement, rtl);
        };
        // A sibling growing taller only moves the trigger, and ResizeObserver does not receive such changes.
        const track = () => {
            const next = trigger.getBoundingClientRect();
            if (
                rect.left !== next.left ||
                rect.top !== next.top ||
                rect.width !== next.width ||
                rect.height !== next.height
            ) {
                rect = next;
                positionPanel(rect, layer, panel, placement, rtl);
            }
            frame = requestAnimationFrame(track);
        };
        positionPanel(rect, layer, panel, placement, rtl);
        let frame = requestAnimationFrame(track);
        const onScroll = (event: Event) => {
            if (!(event.target instanceof Node) || !layer.contains(event.target)) update();
        };
        const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update);
        observer?.observe(panel);
        // When a drawer has just started entering, the trigger is still offscreen. Only a trigger that was once visible leaving the viewport means it should close.
        let seen = false;
        const visibility =
            typeof IntersectionObserver === 'undefined'
                ? undefined
                : new IntersectionObserver((entries) => {
                      const entry = entries[entries.length - 1]!;
                      layer.style.visibility = entry.isIntersecting ? '' : 'hidden';
                      if (entry.isIntersecting) seen = true;
                      else if (seen) closeRef.current();
                  });
        visibility?.observe(trigger);
        const viewport = window.visualViewport;
        window.addEventListener('resize', update);
        window.addEventListener('scroll', onScroll, true);
        viewport?.addEventListener('resize', update);
        viewport?.addEventListener('scroll', update);
        const onMotionEnd = (event: Event) => {
            if (event.target instanceof Element && event.target.contains(trigger)) update();
        };
        container.addEventListener('transitionend', onMotionEnd);
        container.addEventListener('animationend', onMotionEnd);
        return () => {
            cancelAnimationFrame(frame);
            observer?.disconnect();
            visibility?.disconnect();
            window.removeEventListener('resize', update);
            window.removeEventListener('scroll', onScroll, true);
            viewport?.removeEventListener('resize', update);
            viewport?.removeEventListener('scroll', update);
            container.removeEventListener('transitionend', onMotionEnd);
            container.removeEventListener('animationend', onMotionEnd);
        };
    }, [open, container, placement]);

    useLayer(open && container !== null, layerRef, triggerRef, onClose, true);

    const onBlur = (event: FocusEvent<HTMLDivElement>) => {
        const next = event.relatedTarget;
        if (open && next instanceof Node && !event.currentTarget.contains(next) && !layerRef.current?.contains(next))
            onClose();
    };

    const renderPanel =
        open && container
            ? (panel: ReactElement) =>
                  createPortal(
                      <div
                          {...scope}
                          ref={layerRef}
                          className="mk-island mk-island-floating"
                          tabIndex={-1}
                      >
                          {panel}
                      </div>,
                      container
                  )
            : undefined;

    return { triggerRef, layerRef, renderPanel, onBlur };
}
