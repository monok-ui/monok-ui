'use client';

import * as React from 'react';
import {
  formatKbdChord,
  getPaginationLinks,
  type KbdPlatform,
} from '@monok-ui/core';

export interface KbdHintProps {
  chord: string;
  platform?: KbdPlatform;
  className?: string;
}

export function KbdHint({
  chord,
  platform = 'mac',
  className,
}: KbdHintProps): React.ReactElement {
  const formatted = formatKbdChord(chord, platform);
  return (
    <kbd
      data-scope="kbd-chord"
      data-part="root"
      data-platform={platform}
      aria-label={formatted.ariaLabel}
      className={className}
    >
      {formatted.displayText}
    </kbd>
  );
}

export interface LinkRelBadgeProps {
  header: string;
  rel?: 'next' | 'prev' | 'first' | 'last';
  className?: string;
}

export function LinkRelBadge({
  header,
  rel = 'next',
  className,
}: LinkRelBadgeProps): React.ReactElement {
  const target = getPaginationLinks(header)[rel];
  return (
    <span
      data-scope="link-header"
      data-part="root"
      data-rel={rel}
      data-present={target ? 'true' : 'false'}
      className={className}
    >
      {target ? `${rel}: ${target}` : `${rel}: none`}
    </span>
  );
}
