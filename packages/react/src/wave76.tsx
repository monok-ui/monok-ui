'use client';

import * as React from 'react';
import {
  formatKbdChord,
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
