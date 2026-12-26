import * as React from 'react';

export interface DomainVerifyCardProps {
  domain: string;
  recordType: 'TXT' | 'CNAME';
  status: 'verified' | 'pending' | 'failed';
  checkedAtLabel?: string;
  className?: string;
}

export function DomainVerifyCard({
  domain,
  recordType,
  status,
  checkedAtLabel,
  className,
}: DomainVerifyCardProps): React.ReactElement {
  return (
    <article className={['mk-cm-dom', className].filter(Boolean).join(' ')} data-status={status}>
      <div className="mk-cm-dom-head">
        <code className="mk-cm-dom-host">{domain}</code>
        <span className="mk-cm-dom-pill">{recordType} · {status}</span>
      </div>
      {checkedAtLabel ? <span className="mk-cm-dom-checked">Last checked {checkedAtLabel}</span> : null}
    </article>
  );
}
