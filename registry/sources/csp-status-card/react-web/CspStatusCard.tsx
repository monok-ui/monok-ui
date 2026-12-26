import * as React from 'react';
import './csp-status-card.css';

export interface CspStatusCardProps {
  policyName: string;
  strictSafe: boolean;
  findingCount: number;
  className?: string;
}

export function CspStatusCard({
  policyName,
  strictSafe,
  findingCount,
  className,
}: CspStatusCardProps): React.ReactElement {
  return (
    <article
      className={className ? `mk-csp-card ${className}` : 'mk-csp-card'}
      data-safe={strictSafe ? 'true' : 'false'}
    >
      <div className="mk-csp-card__head">
        <strong className="mk-csp-card__title">{policyName}</strong>
        <span className="mk-csp-card__badge">{strictSafe ? 'STRICT' : `${findingCount} ISSUES`}</span>
      </div>
      <p className="mk-csp-card__meta">
        {strictSafe ? 'No unsafe-inline, unsafe-eval, wildcard, or data: script rules.' : 'Review flagged directives before production deploy.'}
      </p>
    </article>
  );
}
