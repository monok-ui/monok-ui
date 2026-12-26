import React from 'react';
import './deployment-row.css';

export type DeploymentStatus = 'building' | 'ready' | 'failed';
export type DeploymentEnv = 'prod' | 'staging' | 'preview';

export interface DeploymentRowProps {
  environment: DeploymentEnv;
  branch: string;
  commitSha: string;
  status: DeploymentStatus;
  durationLabel: string;
  onRollback?: () => void;
}

export function DeploymentRow({
  environment,
  branch,
  commitSha,
  status,
  durationLabel,
  onRollback,
}: DeploymentRowProps) {
  return (
    <article className="mk-cm-deploy" data-status={status}>
      <div className="mk-cm-deploy-main">
        <span className="mk-cm-deploy-env">{environment}</span>
        <strong>{branch}</strong>
        <code>{commitSha.slice(0, 7)}</code>
      </div>
      <div className="mk-cm-deploy-meta">
        <span className="mk-cm-deploy-status" data-status={status}>
          {status}
        </span>
        <span>{durationLabel}</span>
        {status === 'ready' && onRollback ? (
          <button type="button" className="mk-cm-deploy-btn" onClick={onRollback}>
            Rollback
          </button>
        ) : null}
      </div>
    </article>
  );
}
