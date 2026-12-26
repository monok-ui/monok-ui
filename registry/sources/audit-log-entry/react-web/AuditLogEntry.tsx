import React from 'react';
import './audit-log-entry.css';

export interface AuditLogEntryProps {
  actor: string;
  action: string;
  resource: string;
  timestamp: string;
  ipAddress?: string;
  severity?: 'info' | 'warning' | 'critical';
}

export function AuditLogEntry({
  actor,
  action,
  resource,
  timestamp,
  ipAddress,
  severity = 'info',
}: AuditLogEntryProps) {
  return (
    <article className="mk-cm-audit" data-severity={severity}>
      <div className="mk-cm-audit-main">
        <span className="mk-cm-audit-badge" data-severity={severity}>
          {severity}
        </span>
        <span className="mk-cm-audit-text">
          <strong>{actor}</strong> {action} <code>{resource}</code>
        </span>
      </div>
      <div className="mk-cm-audit-meta">
        {ipAddress ? <code className="mk-cm-audit-ip">{ipAddress}</code> : null}
        <time className="mk-cm-audit-time">{timestamp}</time>
      </div>
    </article>
  );
}
