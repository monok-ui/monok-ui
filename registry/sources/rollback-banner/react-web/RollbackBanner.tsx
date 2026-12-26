import * as React from 'react';

export interface RollbackBannerProps {
  environment: string;
  currentSha: string;
  targetSha: string;
  disabled?: boolean;
  onRollback?: () => void;
  className?: string;
}

export function RollbackBanner({
  environment,
  currentSha,
  targetSha,
  disabled = false,
  onRollback,
  className,
}: RollbackBannerProps): React.ReactElement {
  return (
    <div role="region" aria-label="Deployment rollback" className={['mk-cm-rollback', className].filter(Boolean).join(' ')}>
      <div className="mk-cm-rollback-info">
        <span className="mk-cm-rollback-env">{environment}</span>
        <span className="mk-cm-rollback-sha">
          {currentSha.slice(0, 7)} → {targetSha.slice(0, 7)}
        </span>
      </div>
      <button
        type="button"
        disabled={disabled}
        className="mk-cm-rollback-btn"
        onClick={onRollback}
      >
        Roll back
      </button>
    </div>
  );
}
