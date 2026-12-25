'use client';

import * as React from 'react';

export type ReleaseBannerTone = 'info' | 'accent' | 'warning';

export interface ReleaseBannerProps {
  badge?: string;
  message: string;
  ctaLabel?: string;
  ctaHref?: string;
  tone?: ReleaseBannerTone;
  dismissible?: boolean;
  onDismiss?: () => void;
  className?: string;
}

/**
 * Independent community Sculpted Solid announcement/release banner.
 * Zero core coupling, zero backdrop-filter, logical CSS, forced-colors HCM.
 */
export function ReleaseBanner({
  badge = 'New',
  message,
  ctaLabel,
  ctaHref,
  tone = 'accent',
  dismissible = true,
  onDismiss,
  className,
}: ReleaseBannerProps) {
  const [dismissed, setDismissed] = React.useState(false);
  if (dismissed) return null;

  const isSafeHref =
    ctaHref && /^(https?:\/\/|\/|#)/i.test(ctaHref.trim()) ? ctaHref.trim() : undefined;
  const cls = ['mk-community-release-banner', className].filter(Boolean).join(' ');

  return (
    <aside
      role="status"
      aria-live="polite"
      className={cls}
      data-tone={tone}
    >
      <span className="mk-community-release-banner__badge">{badge}</span>
      <span className="mk-community-release-banner__message">{message}</span>
      {ctaLabel && isSafeHref ? (
        <a className="mk-community-release-banner__cta" href={isSafeHref}>
          {ctaLabel}
        </a>
      ) : null}
      {dismissible ? (
        <button
          type="button"
          className="mk-community-release-banner__close"
          aria-label="Dismiss announcement"
          onClick={() => {
            setDismissed(true);
            onDismiss?.();
          }}
        >
          ×
        </button>
      ) : null}
    </aside>
  );
}
