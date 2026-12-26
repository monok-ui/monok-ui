'use client';

import * as React from 'react';

export interface ApiEndpointBadgeProps {
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  latencyMs?: number;
  className?: string;
}

export function ApiEndpointBadge({
  method,
  path,
  latencyMs,
  className,
}: ApiEndpointBadgeProps): React.ReactElement {
  return (
    <div data-community="api-endpoint-badge" data-method={method} className={className}>
      <span data-part="method">{method}</span>
      <code data-part="path">{path}</code>
      {typeof latencyMs === 'number' && Number.isFinite(latencyMs) ? (
        <span data-part="latency">{Math.max(0, Math.round(latencyMs))}ms</span>
      ) : null}
    </div>
  );
}
