import React from 'react';
import './webhook-secret-card.css';

export interface WebhookSecretCardProps {
  endpointName: string;
  maskedSecret: string;
  lastRotated?: string;
  revealed?: boolean;
  onToggleReveal?: () => void;
  onRotate?: () => void;
}

export function WebhookSecretCard({
  endpointName,
  maskedSecret,
  lastRotated,
  revealed = false,
  onToggleReveal,
  onRotate,
}: WebhookSecretCardProps) {
  return (
    <article className="mk-cm-secret">
      <div className="mk-cm-secret-main">
        <strong>{endpointName}</strong>
        <code>{maskedSecret}</code>
        {lastRotated ? <span className="mk-cm-secret-meta">Rotated {lastRotated}</span> : null}
      </div>
      <div className="mk-cm-secret-actions">
        {onToggleReveal ? (
          <button type="button" className="mk-cm-secret-btn" onClick={onToggleReveal}>
            {revealed ? 'Hide' : 'Reveal'}
          </button>
        ) : null}
        {onRotate ? (
          <button type="button" className="mk-cm-secret-btn" onClick={onRotate}>
            Rotate
          </button>
        ) : null}
      </div>
    </article>
  );
}
