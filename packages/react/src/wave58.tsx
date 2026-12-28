'use client';

import * as React from 'react';
import { formatChordDisplay } from '@monok-ui/core';

export interface ShortcutChordBadgeProps {
  chord: string;
  isMac?: boolean;
  className?: string;
}

export function ShortcutChordBadge({
  chord,
  isMac = true,
  className,
}: ShortcutChordBadgeProps): React.ReactElement {
  return (
    <kbd data-scope="shortcut-chord" data-part="root" className={className}>
      {formatChordDisplay(chord, isMac)}
    </kbd>
  );
}
