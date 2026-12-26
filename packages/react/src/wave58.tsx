'use client';

import * as React from 'react';
import { formatChordDisplay, truncateMiddle } from '@monok-ui/core';

export interface TruncatedIdTextProps {
  value: string;
  headChars?: number;
  tailChars?: number;
  className?: string;
}

export function TruncatedIdText({
  value,
  headChars = 6,
  tailChars = 4,
  className,
}: TruncatedIdTextProps): React.ReactElement {
  return (
    <span data-scope="truncated-id" data-part="root" title={value} className={className}>
      {truncateMiddle(value, headChars, tailChars)}
    </span>
  );
}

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
