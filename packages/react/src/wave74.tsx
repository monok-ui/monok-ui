'use client';

import * as React from 'react';
import {
  resolveSeparatorSemantics,
  type SeparatorOrientation,
} from '@monok-ui/core';

export interface SeparatorProps {
  orientation?: SeparatorOrientation;
  decorative?: boolean;
  className?: string;
}

export function Separator({
  orientation = 'horizontal',
  decorative = false,
  className,
}: SeparatorProps): React.ReactElement {
  const sem = resolveSeparatorSemantics({ orientation, decorative });
  return (
    <div
      role={sem.role}
      aria-orientation={sem.ariaOrientation}
      data-scope="separator"
      data-part="root"
      data-orientation={sem.orientation}
      data-decorative={sem.decorative ? 'true' : 'false'}
      className={className}
    />
  );
}
