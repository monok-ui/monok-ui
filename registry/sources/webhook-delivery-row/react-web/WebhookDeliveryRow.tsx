import React, { useState } from 'react';
import './webhook-delivery-row.css';

export interface WebhookDeliveryRowProps {
  event: string;
  statusCode: number;
  latencyMs: number;
  timestamp: string;
  payloadPreview?: string;
  onRetry?: () => void;
}

export function WebhookDeliveryRow({
  event,
  statusCode,
  latencyMs,
  timestamp,
  payloadPreview,
  onRetry,
}: WebhookDeliveryRowProps) {
  const [expanded, setExpanded] = useState(false);
  const ok = statusCode >= 200 && statusCode < 300;
  const tone = ok ? 'success' : statusCode >= 400 ? 'danger' : 'warning';

  return (
    <article className="mk-cm-webhook-row" data-tone={tone}>
      <div className="mk-cm-webhook-main">
        <span className="mk-cm-webhook-status" data-tone={tone}>
          {statusCode}
        </span>
        <div className="mk-cm-webhook-meta">
          <code className="mk-cm-webhook-event">{event}</code>
          <span className="mk-cm-webhook-sub">
            {latencyMs}ms · {timestamp}
          </span>
        </div>
        <div className="mk-cm-webhook-actions">
          {payloadPreview ? (
            <button
              type="button"
              className="mk-cm-webhook-btn"
              aria-expanded={expanded}
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? 'Hide payload' : 'Payload'}
            </button>
          ) : null}
          {!ok && onRetry ? (
            <button type="button" className="mk-cm-webhook-btn" onClick={onRetry}>
              Retry
            </button>
          ) : null}
        </div>
      </div>
      {expanded && payloadPreview ? (
        <pre className="mk-cm-webhook-pre">{payloadPreview}</pre>
      ) : null}
    </article>
  );
}
