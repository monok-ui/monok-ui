import * as React from 'react';
import './env-badge-strip.css';

export type EnvTier = 'dev' | 'staging' | 'production';

export interface EnvBadgeStripProps {
  env: EnvTier;
  commitSha?: string;
  region?: string;
  className?: string;
}

const ENV_LABELS: Record<EnvTier, string> = {
  dev: 'DEV',
  staging: 'STAGING',
  production: 'PROD',
};

export function EnvBadgeStrip({
  env,
  commitSha,
  region,
  className,
}: EnvBadgeStripProps): React.ReactElement {
  const shortSha = commitSha ? commitSha.slice(0, 7) : undefined;
  return (
    <div
      className={className ? `mk-env-strip ${className}` : 'mk-env-strip'}
      data-env={env}
      role="status"
      aria-label={`Environment ${ENV_LABELS[env]}`}
    >
      <span className="mk-env-strip__pill">{ENV_LABELS[env]}</span>
      {region ? <span className="mk-env-strip__meta">{region}</span> : null}
      {shortSha ? <code className="mk-env-strip__sha">{shortSha}</code> : null}
    </div>
  );
}
