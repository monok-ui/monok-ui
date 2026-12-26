'use client';

import * as React from 'react';

export interface WebhookRetryAttempt {
  attempt: number;
  statusCode: number;
  delayMs: number;
  timestamp: string;
}

export interface WebhookRetryTimelineProps {
  attempts: readonly WebhookRetryAttempt[];
  className?: string;
}

export function WebhookRetryTimeline({
  attempts,
  className,
}: WebhookRetryTimelineProps): React.ReactElement {
  return (
    <ol data-community="webhook-retry-timeline" className={className}>
      {attempts.map((item) => (
        <li key={item.attempt} data-ok={item.statusCode >= 200 && item.statusCode < 300 ? 'true' : 'false'}>
          <span data-part="attempt">#{item.attempt}</span>
          <span data-part="status">HTTP {item.statusCode}</span>
          <span data-part="delay">+{Math.max(0, Math.round(item.delayMs))}ms</span>
          <time data-part="time">{item.timestamp}</time>
        </li>
      ))}
    </ol>
  );
}
