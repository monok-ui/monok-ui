import * as React from 'react';

export interface CspPolicyCardProps {
  directive: string;
  mode: 'enforcing' | 'report-only';
  usesNonce?: boolean;
  violationCount?: number;
  className?: string;
}

export function CspPolicyCard({
  directive,
  mode,
  usesNonce = true,
  violationCount = 0,
  className,
}: CspPolicyCardProps): React.ReactElement {
  const safeCount = Number.isFinite(violationCount) && violationCount >= 0 ? Math.floor(violationCount) : 0;

  return (
    <article className={['mk-cm-csp', className].filter(Boolean).join(' ')} data-mode={mode}>
      <div className="mk-cm-csp-head">
        <code className="mk-cm-csp-dir">{directive}</code>
        <span className="mk-cm-csp-mode">{mode}</span>
      </div>
      <div className="mk-cm-csp-meta">
        <span>{usesNonce ? 'Strict nonce enabled' : 'Static allowlist'}</span>
        <span>{safeCount} violations</span>
      </div>
    </article>
  );
}
