import React from 'react';
import './feature-flag-row.css';

export interface FeatureFlagRowProps {
  keyName: string;
  description?: string;
  enabled: boolean;
  rolloutPercent?: number;
  environment?: string;
  onToggle?: (next: boolean) => void;
}

export function FeatureFlagRow({
  keyName,
  description,
  enabled,
  rolloutPercent = 100,
  environment = 'Production',
  onToggle,
}: FeatureFlagRowProps) {
  const safePct = Number.isFinite(rolloutPercent)
    ? Math.min(100, Math.max(0, Math.round(rolloutPercent)))
    : 100;

  return (
    <div className="mk-cm-flag" role="group" aria-label={keyName}>
      <div className="mk-cm-flag-meta">
        <div className="mk-cm-flag-top">
          <code className="mk-cm-flag-key">{keyName}</code>
          <span className="mk-cm-flag-pill">{environment}</span>
          <span className="mk-cm-flag-pill">{safePct}%</span>
        </div>
        {description ? <p className="mk-cm-flag-desc">{description}</p> : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        aria-label={`Toggle ${keyName}`}
        className="mk-cm-flag-switch"
        data-checked={enabled ? 'true' : 'false'}
        onClick={() => onToggle?.(!enabled)}
      >
        {enabled ? 'On' : 'Off'}
      </button>
    </div>
  );
}
