'use client';

import * as React from 'react';
import { extractInitials, pickAvatarToneIndex } from '@monok-ui/core';

export interface InitialsChipProps {
  name: string;
  buckets?: number;
  className?: string;
}

export function InitialsChip({
  name,
  buckets = 6,
  className,
}: InitialsChipProps): React.ReactElement {
  return (
    <span
      data-scope="initials-chip"
      data-part="root"
      data-tone={pickAvatarToneIndex(name, buckets)}
      aria-label={name}
      className={className}
    >
      {extractInitials(name)}
    </span>
  );
}
