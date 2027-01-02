'use client';

import { usePortalScope } from './internal/theme-context.js';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import { ImageIcon } from 'lucide-react';
import { createPortal } from 'react-dom';
import { classNames } from './internal/class-names.js';
import { useDialog } from './internal/use-dialog.js';
import { useIsomorphicLayoutEffect } from './internal/layout-effect.js';

export type ImageColor =
    | 'white'
    | 'default'
    | 'app-pink'
    | 'purple'
    | 'app-blue'
    | 'app-yellow'
    | 'app-orange'
    | 'app-teal'
    | 'app-green'
    | 'app-red'
    | 'lime-green'
    | 'yellow-green'
    | 'brown'
    | 'warm-peach-pink';

export interface ImageProps extends Omit<
    React.ImgHTMLAttributes<HTMLImageElement>,
    'src' | 'alt' | 'width' | 'height' | 'onLoad' | 'onError'
> {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Image URL (required). */
    src: string;
    /** Accessible alt text. Leave empty for decorative images. */
    alt?: string;
    /** Image width. */
    width?: number | string;
    /** Image height. */
    height?: number | string;
    /** Background color (same base colors as Card without patterns; `'white'` is pure white; default `'white'`; applies only when `variant='bordered'`). */
    color?: ImageColor;
    /** Frame style: `'default'` uses a strong shadow and large radius (default), `'bordered'` uses a soft shadow and small radius, `'stamp'` uses a perforated stamp border. */
    variant?: 'default' | 'bordered' | 'stamp';
    /** Issue year printed on the top-right corner when `variant='stamp'`, such as `"2026"`. Hidden if omitted. */
    stampYear?: string;
    /** Whether to enable lazy loading. */
    lazy?: boolean;
    /** Whether clicking the image opens a full-size preview. */
    preview?: boolean;
    /** Called when the image finishes loading. */
    onLoad?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
    /** Called when the image fails to load. */
    onError?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
}

export const Image: React.FC<ImageProps> = ({
    messages,
    src,
    alt = '',
    width,
    height,
    color = 'white',
    variant = 'default',
    lazy = false,
    preview = true,
    stampYear,
    className,
    style,
    onLoad,
    onError,
    ...rest
}) => {
    const t = useMessages(messages);
    // failed: show the error placeholder when the main image fails to load.
    const [failed, setFailed] = useState(false);
    const [loaded, setLoaded] = useState(false);
    const frameRef = useRef<HTMLButtonElement>(null);
    const [previewOpen, setPreviewOpen] = useState(false);
    // When the preview nearly fills the viewport, pin the close button to the top-right corner of the viewport instead of over the image.
    const [previewFillsScreen, setPreviewFillsScreen] = useState(false);
    const visible = previewOpen && preview && !failed;
    const { dialogRef, ownsPress } = useDialog(visible, () => setPreviewOpen(false));
    const portalScope = usePortalScope(frameRef, visible);
    const previewImgRef = useRef<HTMLImageElement | null>(null);
    const imgRef = useRef<HTMLImageElement>(null);

    // Reset load state whenever src changes.
    useEffect(() => {
        const img = imgRef.current;
        // In a page from the server the picture can be there, or have failed, before React listens to it.
        const settled = Boolean(img?.complete && img.getAttribute('src'));
        setFailed(settled && img!.naturalWidth === 0);
        setLoaded(settled);
    }, [src]);

    const handleLoad = useCallback(
        (e: React.SyntheticEvent<HTMLImageElement>) => {
            setLoaded(true);
            onLoad?.(e);
        },
        [onLoad]
    );

    const handleError = useCallback(
        (e: React.SyntheticEvent<HTMLImageElement>) => {
            // Load failed -> show error placeholder.
            setFailed(true);
            setLoaded(true);
            onError?.(e);
        },
        [onError]
    );

    useIsomorphicLayoutEffect(() => {
        if (!visible) {
            setPreviewOpen(false);
            setPreviewFillsScreen(false);
            return;
        }
        const element = previewImgRef.current;
        if (!element) return;
        const measure = () => {
            setPreviewFillsScreen(element.offsetWidth >= window.innerWidth * 0.8);
        };
        measure();
        const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure);
        observer?.observe(element);
        window.addEventListener('resize', measure);
        return () => {
            observer?.disconnect();
            window.removeEventListener('resize', measure);
        };
    }, [visible]);

    if (failed) {
        return (
            <span
                className={classNames(
                    'mk-island mk-island-image',
                    color !== 'white' && `mk-island-image-${color}`,
                    'mk-island-image-error',
                    className
                )}
                style={{ width, height, ...style }}
                role="img"
                aria-label={alt || t.imageFailed}
            >
                <ImageIcon color="var(--mk-island-icon-color)" size={32} aria-hidden="true" />
                <span>{t.imageFailed}</span>
            </span>
        );
    }

    const frameCls = classNames(
        'mk-island mk-island-image',
        variant === 'default' && 'mk-island-image-variant-default',
        variant === 'stamp' && 'mk-island-image-variant-stamp',
        variant === 'bordered' && color !== 'white' && `mk-island-image-${color}`,
        loaded && 'mk-island-image-loaded',
        preview && 'mk-island-image-preview',
        className
    );
    const frameStyle: React.CSSProperties = { width, height, ...style };

    const content = (
        <img
            ref={imgRef}
            src={src}
            alt={alt}
            loading={lazy ? 'lazy' : undefined}
            className="mk-island-image-img"
            onLoad={handleLoad}
            onError={handleError}
            {...rest}
        />
    );

    // Stamp text overlay: rendered on the top-right corner only when `variant='stamp'` and `stampYear` is provided.
    const stampExtra = variant === 'stamp' && stampYear && <span className="mk-island-image-stamp-year">{stampYear}</span>;

    // Click to preview: renders the frame as a button (native Enter / Space support) and portals the preview overlay to document.body.
    if (preview) {
        return (
            <>
                <button ref={frameRef} type="button" className={frameCls} style={frameStyle} onClick={() => setPreviewOpen(true)}>
                    {content}
                    {stampExtra}
                </button>
                {visible &&
                    createPortal(
                        <div
                            {...portalScope}
                            className="mk-island mk-island-image-mask"
                            onClick={() => ownsPress() && setPreviewOpen(false)}
                        >
                            <div
                                ref={dialogRef}
                                className="mk-island-image-dialog"
                                role="dialog"
                                aria-modal="true"
                                aria-label={t.viewImage(alt ?? '')}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <button
                                    type="button"
                                    className={classNames('mk-island-image-close-btn', previewFillsScreen && 'mk-island-image-close-btn-corner')}
                                    aria-label={t.closePreview}
                                    onClick={() => setPreviewOpen(false)}
                                >
                                    <span className="mk-island-image-close-mark" />
                                </button>
                                <img ref={previewImgRef} src={src} alt={alt} className="mk-island-image-preview-img" />
                            </div>
                        </div>,
                        document.body
                    )}
            </>
        );
    }

    return (
        <span className={frameCls} style={frameStyle}>
            {content}
            {stampExtra}
        </span>
    );
};

Image.displayName = 'Image';
