import * as React from 'react';
import './cors-origin-pill.css';

export interface CorsOriginPillProps {
  origin: string;
  trusted: boolean;
  credentials?: boolean;
  className?: string;
}

export function CorsOriginPill({
  origin,
  trusted,
  credentials = false,
  className,
}: CorsOriginPillProps): React.ReactElement {
  return (
    <div
      className={className ? `mk-cors-pill ${className}` : 'mk-cors-pill'}
      data-trusted={trusted ? 'true' : 'false'}
      role="status"
      aria-label={`${trusted ? 'Allowed' : 'Blocked'} origin ${origin}`}
    >
      <span className="mk-cors-pill__badge">{trusted ? 'ALLOW' : 'BLOCK'}</span>
      <code className="mk-cors-pill__origin">{origin}</code>
      {credentials ? <span className="mk-cors-pill__flag">credentials</span> : null}
    </div>
  );
}
