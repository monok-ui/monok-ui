'use client';

import { BLOB_PATH, BlobClip } from './internal/blob.js';
import { useLayer } from './internal/use-layer.js';
import React, { useState, useRef, useCallback, useEffect, useId } from 'react';
import { classNames } from './internal/class-names.js';

export type TooltipPlacement =
    | 'top'
    | 'top-start'
    | 'top-end'
    | 'bottom'
    | 'bottom-start'
    | 'bottom-end'
    | 'left'
    | 'left-start'
    | 'left-end'
    | 'right'
    | 'right-start'
    | 'right-end';

export type TooltipTrigger = 'hover' | 'focus' | 'click';

/** A rounded rectangle, or the hand-cut shape Modal has as well. */
export type TooltipVariant = 'default' | 'blob';

const BLOB_BG = 'var(--mk-island-tooltip-bg, var(--mk-island-bg-surface))';
const BLOB_STROKE = 'var(--mk-island-tooltip-border, var(--mk-island-border-control))';

/** SVG fill + stroke along the organic path, with the border following the irregular outline. */
const BlobShape: React.FC = () => (
    // monok-graphic: the border of a shape CSS cannot draw
    <svg className="mk-island-tooltip-blob-svg" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden>
        <path
            d={BLOB_PATH}
            fill={BLOB_BG}
            stroke={BLOB_STROKE}
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
            strokeLinejoin="round"
        />
    </svg>
);

export interface TooltipProps {
    /** Tooltip content, supporting multiple lines (line breaks via \n or <br/>). */
    title: React.ReactNode;
    /** Placement. */
    placement?: TooltipPlacement;
    /** Trigger mode. */
    trigger?: TooltipTrigger;
    /** Shape. Defaults to `default`. */
    variant?: TooltipVariant;
    /** Whether to show the border (including the arrow stroke). */
    bordered?: boolean;
    /** Child element (the trigger). */
    children: React.ReactElement;
    /** Custom class name. */
    className?: string;
    /** Custom inline style. */
    style?: React.CSSProperties;
}

export const Tooltip: React.FC<TooltipProps> = ({
    title,
    placement = 'top',
    trigger = 'hover',
    variant = 'default',
    bordered = true,
    children,
    className,
    style,
}) => {
    const [visible, setVisible] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const tipRef = useRef<HTMLDivElement>(null);
    const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const rawId = useId().replace(/:/g, '');
    const clipId = `mk-island-tooltip-clip-${rawId}`;
    const tooltipId = `mk-island-tooltip-${rawId}`;

    const show = useCallback(() => {
        clearTimeout(timerRef.current);
        setVisible(true);
    }, []);

    const hide = useCallback(() => {
        timerRef.current = setTimeout(() => setVisible(false), 100);
    }, []);

    useEffect(() => () => clearTimeout(timerRef.current), []);
    useLayer(visible, tipRef, rootRef, () => setVisible(false));

    const child = React.Children.only(children);

    // Describe the mouse / focus / click handlers the child element may carry using a structural type
    const childProps = child.props as {
        onMouseEnter?: React.MouseEventHandler;
        onMouseLeave?: React.MouseEventHandler;
        onFocus?: React.FocusEventHandler;
        onBlur?: React.FocusEventHandler;
        onClick?: React.MouseEventHandler;
    };

    const triggerProps: Record<string, unknown> = {
        // Let screen readers read out the tooltip content when the trigger receives focus / is described on hover
        // Only effective while shown, so a hidden tooltip is not still read out
        'aria-describedby': visible
            ? [(child.props as { 'aria-describedby'?: string })['aria-describedby'], tooltipId]
                  .filter(Boolean)
                  .join(' ')
            : (child.props as { 'aria-describedby'?: string })['aria-describedby'],
    };

    if (trigger !== 'click') {
        // With the pointer alone, the keyboard would never get to it.
        triggerProps.onFocus = (e: React.FocusEvent) => {
            show();
            childProps.onFocus?.(e);
        };
        triggerProps.onBlur = (e: React.FocusEvent) => {
            hide();
            childProps.onBlur?.(e);
        };
    }
    if (trigger === 'hover') {
        triggerProps.onMouseEnter = (e: React.MouseEvent) => {
            show();
            childProps.onMouseEnter?.(e);
        };
        triggerProps.onMouseLeave = (e: React.MouseEvent) => {
            hide();
            childProps.onMouseLeave?.(e);
        };
    } else if (trigger === 'click') {
        triggerProps.onClick = (e: React.MouseEvent) => {
            setVisible((v) => !v);
            childProps.onClick?.(e);
        };
    }

    const placementClass = `mk-island-tooltip-${placement}`;
    const isBlob = variant === 'blob';

    return (
        <div ref={rootRef} className={classNames('mk-island mk-island-tooltip-wrapper', className)} style={style}>
            {React.cloneElement(child, triggerProps)}
            <div
                ref={tipRef}
                className={classNames(
                    'mk-island-tooltip',
                    placementClass,
                    isBlob && 'mk-island-tooltip-blob',
                    bordered ? 'mk-island-tooltip-bordered' : 'mk-island-tooltip-borderless',
                    { 'mk-island-tooltip-visible': visible }
                )}
                role="tooltip"
                id={tooltipId}
                aria-hidden={!visible}
                onMouseEnter={trigger === 'hover' ? show : undefined}
                onMouseLeave={trigger === 'hover' ? hide : undefined}
            >
                {isBlob ? (
                    <>
                        <div className="mk-island-tooltip-blob-body">
                            <BlobClip id={clipId} />
                            {bordered && <BlobShape />}
                            <div className="mk-island-tooltip-blob-content" style={{ clipPath: `url(#${clipId})` }}>
                                <div className="mk-island-tooltip-content">{title}</div>
                            </div>
                        </div>
                        <span className="mk-island-tooltip-tail" aria-hidden />
                    </>
                ) : (
                    <div className="mk-island-tooltip-content">{title}</div>
                )}
            </div>
        </div>
    );
};

Tooltip.displayName = 'Tooltip';
