import React, { useState } from 'react';
import './api-key-row.css';

export interface ApiKeyRowProps {
  label: string;
  keyValue: string;
  lastUsed?: string;
  prefixChars?: number;
  suffixChars?: number;
  onCopy?: (value: string) => void;
  onRotate?: () => void;
  onRevoke?: () => void;
}

function maskKey(raw: string, prefixChars: number, suffixChars: number): string {
  const safePrefix = Math.max(0, prefixChars);
  const safeSuffix = Math.max(0, suffixChars);
  if (raw.length <= safePrefix + safeSuffix) {
    return '•'.repeat(Math.max(8, raw.length));
  }
  return `${raw.substring(0, safePrefix)}••••••••${raw.substring(raw.length - safeSuffix)}`;
}

export function ApiKeyRow({
  label,
  keyValue,
  lastUsed,
  prefixChars = 7,
  suffixChars = 4,
  onCopy,
  onRotate,
  onRevoke,
}: ApiKeyRowProps) {
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(keyValue);
      }
      setCopied(true);
      onCopy?.(keyValue);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Non-fatal in restricted clipboard contexts.
    }
  };

  return (
    <div className="mk-cm-apikey-row" role="group" aria-label={label}>
      <div className="mk-cm-apikey-meta">
        <span className="mk-cm-apikey-label">{label}</span>
        {lastUsed ? <span className="mk-cm-apikey-time">{lastUsed}</span> : null}
      </div>
      <div className="mk-cm-apikey-value-wrap">
        <code className="mk-cm-apikey-code">
          {revealed ? keyValue : maskKey(keyValue, prefixChars, suffixChars)}
        </code>
      </div>
      <div className="mk-cm-apikey-actions">
        <button
          type="button"
          className="mk-cm-apikey-btn"
          aria-pressed={revealed}
          onClick={() => setRevealed((prev) => !prev)}
        >
          {revealed ? 'Hide' : 'Reveal'}
        </button>
        <button type="button" className="mk-cm-apikey-btn" onClick={handleCopy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
        {onRotate ? (
          <button type="button" className="mk-cm-apikey-btn" onClick={onRotate}>
            Rotate
          </button>
        ) : null}
        {onRevoke ? (
          <button
            type="button"
            className="mk-cm-apikey-btn mk-cm-apikey-btn--danger"
            onClick={onRevoke}
          >
            Revoke
          </button>
        ) : null}
      </div>
    </div>
  );
}
