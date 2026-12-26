import * as React from 'react';

export interface CiBuildRowProps {
  workflow: string;
  branch: string;
  status: 'passed' | 'running' | 'failed';
  durationLabel: string;
  commitSha: string;
  className?: string;
}

export function CiBuildRow({
  workflow,
  branch,
  status,
  durationLabel,
  commitSha,
  className,
}: CiBuildRowProps): React.ReactElement {
  return (
    <article className={['mk-cm-ci', className].filter(Boolean).join(' ')} data-status={status}>
      <div className="mk-cm-ci-main">
        <span className="mk-cm-ci-dot" aria-hidden="true" />
        <span className="mk-cm-ci-name">{workflow}</span>
        <code className="mk-cm-ci-branch">{branch}</code>
      </div>
      <div className="mk-cm-ci-meta">
        <code className="mk-cm-ci-sha">{commitSha.slice(0, 7)}</code>
        <span className="mk-cm-ci-dur">{durationLabel}</span>
      </div>
    </article>
  );
}
