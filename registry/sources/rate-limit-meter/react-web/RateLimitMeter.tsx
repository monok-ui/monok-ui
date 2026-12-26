'use client';

import * as React from 'react';

export interface RateLimitMeterProps {
  remaining: number;
  limit: number;
  resetLabel?: string;
  className?: string;
}

export function RateLimitMeter({
  remaining,
  limit,
  resetLabel,
  className,
}: RateLimitMeterProps): React.ReactElement {
  const safeLimit = Math.max(1, Math.floor(limit));
  const safeRemaining = Math.max(0, Math.min(safeLimit, Math.floor(remaining)));
  const ratio = Math.round((safeRemaining / safeLimit) * 100);
  const state = safeRemaining === 0 ? 'exhausted' : ratio <= 20 ? 'low' : 'ok';

  return (
    <div data-community="rate-limit-meter" data-state={state} className={className}>
      <div data-part="header">
        <span data-part="quota">
          {safeRemaining} / {safeLimit} remaining
        </span>
        {resetLabel ? <span data-part="reset">{resetLabel}</span> : null}
      </div>
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={safeLimit}
        aria-valuenow={safeRemaining}
        data-part="track"
      >
        <div data-part="fill" style={{ inlineSize: `${ratio}%` }} />
      </div>
    </div>
  );
}
