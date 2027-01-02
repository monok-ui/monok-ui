'use client';

import { useMessages } from './internal/messages.js';
import type { Messages } from '../shared/messages.js';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { UserIcon } from 'lucide-react';
import { classNames } from './internal/class-names.js';
import { useIsomorphicLayoutEffect } from './internal/layout-effect.js';

export type AvatarShape = 'circle' | 'square';

export type AvatarSize = 'small' | 'middle' | 'large';

const PRESET_SIZE: Record<AvatarSize, number> = {
    small: 32,
    middle: 40,
    large: 48,
};

// Font size (px) for each preset size; custom numeric sizes scale by 0.4.
const PRESET_FONT: Record<AvatarSize, number> = {
    small: 14,
    middle: 16,
    large: 20,
};

export interface AvatarProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, 'onError'> {
    /** Replaces built-in text of this component. */
    messages?: Partial<Messages>;
    /** Shape: circle or rounded square. */
    shape?: AvatarShape;
    /** Size: preset small / middle / large, or any pixel number. */
    size?: number | AvatarSize;
    /** Image URL. Falls back to the icon or text if loading fails. */
    src?: string;
    /** Alternative text for the image (accessibility). Applies only to image avatars. */
    alt?: string;
    /** Fallback icon shown when src is empty or fails to load. Defaults to the user icon. */
    icon?: React.ReactNode;
    /** Padding (px) between the text or icon and the avatar edge; wide text scales down proportionally. */
    gap?: number;
    /** Called when the image fails to load. Return false to prevent falling back to placeholder content. */
    onError?: () => boolean;
    /** Avatar content: text renders a text avatar; passing an icon component renders an icon avatar. */
    children?: React.ReactNode;
}

export const Avatar: React.FC<AvatarProps> & { Group: React.FC<AvatarGroupProps> } = ({
    messages,
    shape = 'circle',
    size = 'middle',
    src,
    alt,
    icon,
    gap = 4,
    onError,
    children,
    className,
    style,
    ...rest
}) => {
    const t = useMessages(messages);
    // Whether the image loaded successfully; false shows the placeholder (icon or text).
    const [isImgLoaded, setIsImgLoaded] = useState(!!src && typeof src !== 'string');
    // Text/icon scale factor, computed from gap when content overflows.
    const [scale, setScale] = useState(1);
    const textRef = useRef<HTMLSpanElement | null>(null);
    // Whether the children turned out to be a picture. Their type does not tell: it says the same of a name and an icon.
    const [isPicture, setIsPicture] = useState(false);

    // Reset image load state when src changes.
    useEffect(() => {
        setIsImgLoaded(!!src);
    }, [src]);

    // Image load failed: call onError and fall back to placeholder content by default.
    const handleImgError = useCallback(() => {
        const canRetry = onError?.();
        if (canRetry !== false) {
            setIsImgLoaded(false);
        }
    }, [onError]);

    const px = typeof size === 'number' ? size : PRESET_SIZE[size];
    const fontPx = typeof size === 'number' ? Math.max(12, Math.round(px * 0.4)) : PRESET_FONT[size];

    useIsomorphicLayoutEffect(() => {
        const el = textRef.current;
        if (!el) return;
        const picture = !el.textContent?.trim() && el.querySelector('svg, img, canvas') !== null;
        setIsPicture(picture);
        if (picture) {
            setScale(1);
            return;
        }
        const textWidth = el.offsetWidth;
        const available = px - gap * 2;
        setScale(textWidth > available && available > 0 ? available / textWidth : 1);
    }, [children, icon, gap, px]);

    const hasImage = !!src && isImgLoaded;
    const hasChildren = React.Children.count(children) > 0;
    // A component in front of other content is the icon, and takes the place alone.
    const nodes = React.Children.toArray(children);
    const first = nodes[0];
    const leading = nodes.length > 1 && React.isValidElement(first) && typeof first.type === 'function' ? first : null;
    const hasTextContent = hasChildren && !isPicture && !leading;

    const cls = classNames(
        'mk-island-avatar',
        shape === 'square' && 'mk-island-avatar-shape-square',
        !hasImage && 'mk-island-avatar-placeholder',
        className
    );

    const sizeStyle: React.CSSProperties = {
        width: px,
        height: px,
        lineHeight: `${px}px`,
        fontSize: fontPx,
        ...style,
    };

    // With image: fill with img. Without image: icon avatar (icon -> icon children -> default user icon) or text avatar (measured and scaled).
    let content: React.ReactNode;
    if (hasImage) {
        content = <img className="mk-island-avatar-img" src={src} alt={alt ?? ''} onError={handleImgError} />;
    } else if (icon || leading || !hasChildren) {
        const iconNode = icon ?? leading ?? (
            <UserIcon color="var(--mk-island-icon-color)" size={Math.round(px * 0.5)} aria-hidden="true" />
        );
        content = <span className="mk-island-avatar-string">{iconNode}</span>;
    } else {
        content = (
            <span className="mk-island-avatar-string" ref={textRef} style={scale < 1 ? { transform: `scale(${scale})` } : undefined}>
                {children}
            </span>
        );
    }

    return (
        <span
            className={cls}
            style={sizeStyle}
            role={!hasImage && !hasTextContent ? 'img' : undefined}
            aria-label={!hasImage && !hasTextContent ? t.avatar : undefined}
            {...rest}
        >
            {content}
        </span>
    );
};

Avatar.displayName = 'Avatar';

// ============================================
// Avatar.Group — Avatar group
// ============================================

export interface AvatarGroupProps extends React.HTMLAttributes<HTMLDivElement> {
    /** Maximum number of avatars to display; extra avatars collapse into "+N". */
    maxCount?: number;
    /** Custom styles for the collapsed "+N" avatar. */
    maxStyle?: React.CSSProperties;
    /** Size passed to child Avatar components when they do not specify one. */
    size?: number | AvatarSize;
    /** Shape passed to child Avatar components. */
    shape?: AvatarShape;
    /** Spacing (px) between avatars in the group. */
    gap?: number;
    /** The avatars. */
    children?: React.ReactNode;
}

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
    maxCount,
    maxStyle,
    size,
    shape,
    gap = 8,
    className,
    children,
    style,
    ...rest
}) => {
    const kids = React.Children.toArray(children) as React.ReactElement[];

    let shown = kids;
    let restCount = 0;
    if (maxCount && maxCount > 0 && kids.length > maxCount) {
        shown = kids.slice(0, maxCount);
        restCount = kids.length - maxCount;
    }

    // Apply group-level size / shape to child Avatar components that do not specify them.
    const decorated = shown.map((kid) => {
        if (!React.isValidElement(kid)) return kid;
        const props = kid.props as Partial<AvatarProps>;
        const cloneProps: Partial<AvatarProps> = {};
        if (size !== undefined && props.size === undefined) cloneProps.size = size;
        if (shape !== undefined && props.shape === undefined) cloneProps.shape = shape;
        return Object.keys(cloneProps).length ? React.cloneElement(kid, cloneProps) : kid;
    });

    return (
        <div
            className={classNames('mk-island mk-island-avatar-group', className)}
            style={{ '--mk-island-avatar-group-gap': `${gap}px`, ...style } as React.CSSProperties}
            {...rest}
        >
            {decorated}
            {restCount > 0 && (
                <span className={classNames('mk-island-avatar', 'mk-island-avatar-placeholder', 'mk-island-avatar-group-more')} style={maxStyle}>
                    <bdi dir="ltr">+{restCount}</bdi>
                </span>
            )}
        </div>
    );
};

AvatarGroup.displayName = 'AvatarGroup';

// Compatibility: Avatar.Group is also accessible as a static property.
Avatar.Group = AvatarGroup;
