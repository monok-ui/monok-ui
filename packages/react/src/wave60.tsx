'use client';

import * as React from 'react';

export interface QueueStatusPillProps {
  completedCount: number;
  totalCount: number;
  failedCount?: number;
  className?: string;
}

export function QueueStatusPill({
  completedCount,
  totalCount,
  failedCount = 0,
  className,
}: QueueStatusPillProps): React.ReactElement {
  return (
    <span
      data-scope="queue-status"
      data-part="root"
      data-has-failures={failedCount > 0 ? 'true' : 'false'}
      role="status"
      className={className}
    >
      {completedCount}/{totalCount} done{failedCount > 0 ? ` · ${failedCount} failed` : ''}
    </span>
  );
}
