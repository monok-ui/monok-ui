import React from 'react';
import './status-incident-card.css';

export interface IncidentUpdate {
  id: string;
  timestamp: string;
  message: string;
}

export interface StatusIncidentCardProps {
  title: string;
  severity: 'operational' | 'degraded' | 'outage';
  services: readonly string[];
  updates?: readonly IncidentUpdate[];
  onSubscribe?: () => void;
}

export function StatusIncidentCard({
  title,
  severity,
  services,
  updates = [],
  onSubscribe,
}: StatusIncidentCardProps) {
  const statusLabel =
    severity === 'operational'
      ? 'Resolved'
      : severity === 'degraded'
        ? 'Degraded performance'
        : 'Major outage';

  return (
    <article className="mk-cm-incident" data-severity={severity}>
      <header className="mk-cm-incident-head">
        <div>
          <span className="mk-cm-incident-badge" data-severity={severity}>
            {statusLabel}
          </span>
          <h3 className="mk-cm-incident-title">{title}</h3>
        </div>
        {onSubscribe ? (
          <button type="button" className="mk-cm-incident-btn" onClick={onSubscribe}>
            Subscribe
          </button>
        ) : null}
      </header>
      {services.length > 0 ? (
        <ul className="mk-cm-incident-services" aria-label="Affected services">
          {services.map((service) => (
            <li key={service} className="mk-cm-incident-chip">
              {service}
            </li>
          ))}
        </ul>
      ) : null}
      {updates.length > 0 ? (
        <ol className="mk-cm-incident-updates">
          {updates.map((u) => (
            <li key={u.id} className="mk-cm-incident-update">
              <time className="mk-cm-incident-time">{u.timestamp}</time>
              <p className="mk-cm-incident-msg">{u.message}</p>
            </li>
          ))}
        </ol>
      ) : null}
    </article>
  );
}
