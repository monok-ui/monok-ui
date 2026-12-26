import * as React from 'react';

export interface SecretRotationRowProps {
  secretName: string;
  lastRotatedLabel: string;
  expiresInDays: number;
  className?: string;
}

export function SecretRotationRow({
  secretName,
  lastRotatedLabel,
  expiresInDays,
  className,
}: SecretRotationRowProps): React.ReactElement {
  const safeDays = Number.isFinite(expiresInDays) ? Math.floor(expiresInDays) : 0;
  const urgency = safeDays <= 7 ? 'urgent' : safeDays <= 30 ? 'soon' : 'healthy';

  return (
    <article className={['mk-cm-rot', className].filter(Boolean).join(' ')} data-urgency={urgency}>
      <div className="mk-cm-rot-main">
        <code className="mk-cm-rot-name">{secretName}</code>
        <span className="mk-cm-rot-meta">Rotated {lastRotatedLabel}</span>
      </div>
      <span className="mk-cm-rot-badge">
        {safeDays <= 0 ? 'Expired' : `Due in ${safeDays}d`}
      </span>
    </article>
  );
}
