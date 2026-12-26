import React, { useState } from 'react';
import './env-var-row.css';

export interface EnvVarRowProps {
  name: string;
  value: string;
  scope?: string;
  secret?: boolean;
  onCopy?: (value: string) => void;
  onDelete?: () => void;
}

export function EnvVarRow({
  name,
  value,
  scope = 'Production',
  secret = true,
  onCopy,
  onDelete,
}: EnvVarRowProps) {
  const [revealed, setRevealed] = useState(!secret);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      }
      setCopied(true);
      onCopy?.(value);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Non-fatal in restricted clipboard contexts.
    }
  };

  return (
    <div className="mk-cm-env-row" role="group" aria-label={name}>
      <div className="mk-cm-env-meta">
        <code className="mk-cm-env-name">{name}</code>
        <span className="mk-cm-env-scope">{scope}</span>
      </div>
      <code className="mk-cm-env-val">{revealed ? value : '••••••••••••'}</code>
      <div className="mk-cm-env-actions">
        {secret ? (
          <button
            type="button"
            className="mk-cm-env-btn"
            aria-pressed={revealed}
            onClick={() => setRevealed((prev) => !prev)}
          >
            {revealed ? 'Hide' : 'Show'}
          </button>
        ) : null}
        <button type="button" className="mk-cm-env-btn" onClick={handleCopy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
        {onDelete ? (
          <button type="button" className="mk-cm-env-btn mk-cm-env-btn--danger" onClick={onDelete}>
            Delete
          </button>
        ) : null}
      </div>
    </div>
  );
}
