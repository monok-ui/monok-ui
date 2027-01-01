'use client';

import * as React from 'react';
import { connectAvatar, syncAvatarImageStatus, type AvatarImageStatus, type AvatarSize } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { mergePartProps } from '@monok-ui/adapters/react';

export type { AvatarSize };

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  /** Full name used for the accessible label and fallback initials. */
  name: string;
  /** URL of the portrait image to display. */
  src?: string;
  /** Size preset for the circular frame. */
  size?: AvatarSize;
  /** Extra image attributes such as loading or crossOrigin. */
  imgProps?: Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'>;
}

export const Avatar = React.forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { name, src, size = 'md', imgProps, className, style, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const hasSrc = Boolean(src && src.trim().length > 0);
  const [status, setStatus] = React.useState<AvatarImageStatus>(hasSrc ? 'loading' : 'idle');
  const [trackedSrc, setTrackedSrc] = React.useState(src);
  const imgRef = React.useRef<HTMLImageElement | null>(null);

  if (trackedSrc !== src) {
    setTrackedSrc(src);
    setStatus(hasSrc ? 'loading' : 'idle');
  }

  React.useEffect(() => {
    if (hasSrc) syncAvatarImageStatus(imgRef.current, setStatus);
  }, [hasSrc, src]);

  const parts = connectAvatar({
    name,
    src,
    status,
    size,
    onStatusChange: setStatus,
  });

  return (
    <span
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      {parts.showImage ? (
        <img
          {...mergePartProps(toPartProps(parts.image), (imgProps ?? {}) as Record<string, unknown>)}
          ref={imgRef}
        />
      ) : null}
      {parts.showFallback ? <span {...toPartProps(parts.fallback)}>{parts.initials}</span> : null}
    </span>
  );
});
