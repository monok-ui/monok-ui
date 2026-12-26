import React from 'react';
import './session-device-row.css';

export interface SessionDeviceRowProps {
  device: string;
  browser?: string;
  location: string;
  lastActive: string;
  isCurrent?: boolean;
  onSignOut?: () => void;
}

export function SessionDeviceRow({
  device,
  browser,
  location,
  lastActive,
  isCurrent = false,
  onSignOut,
}: SessionDeviceRowProps) {
  return (
    <article className="mk-cm-session" data-current={isCurrent ? 'true' : undefined}>
      <div className="mk-cm-session-main">
        <span className="mk-cm-session-device">
          {device}
          {browser ? ` · ${browser}` : ''}
        </span>
        <span className="mk-cm-session-meta">
          <span>{location}</span>
          <time>{lastActive}</time>
        </span>
      </div>
      <div className="mk-cm-session-actions">
        {isCurrent ? <span className="mk-cm-session-badge">Current</span> : null}
        {!isCurrent && onSignOut ? (
          <button type="button" className="mk-cm-session-btn" onClick={onSignOut}>
            Sign out
          </button>
        ) : null}
      </div>
    </article>
  );
}
