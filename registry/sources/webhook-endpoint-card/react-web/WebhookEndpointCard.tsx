import * as React from 'react';

export interface WebhookEndpointCardProps {
  url: string;
  eventsCount: number;
  status: 'active' | 'paused' | 'failing';
  lastStatusCode?: number;
  className?: string;
}

export function WebhookEndpointCard({
  url,
  eventsCount,
  status,
  lastStatusCode,
  className,
}: WebhookEndpointCardProps): React.ReactElement {
  const safeEvents = Number.isFinite(eventsCount) && eventsCount >= 0 ? Math.floor(eventsCount) : 0;

  return (
    <article className={['mk-cm-wh', className].filter(Boolean).join(' ')} data-status={status}>
      <div className="mk-cm-wh-head">
        <code className="mk-cm-wh-url">{url}</code>
        <span className="mk-cm-wh-pill">{status}</span>
      </div>
      <div className="mk-cm-wh-meta">
        <span>{safeEvents} subscribed events</span>
        {lastStatusCode !== undefined ? <code>HTTP {lastStatusCode}</code> : null}
      </div>
    </article>
  );
}
