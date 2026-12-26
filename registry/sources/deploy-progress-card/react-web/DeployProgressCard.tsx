import * as React from 'react';
import './deploy-progress-card.css';

export interface DeployProgressCardProps {
  service: string;
  stage: string;
  percent: number;
  className?: string;
}

export function DeployProgressCard({
  service,
  stage,
  percent,
  className,
}: DeployProgressCardProps): React.ReactElement {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));
  return (
    <article className={className ? `mk-deploy-card ${className}` : 'mk-deploy-card'}>
      <div className="mk-deploy-card__head">
        <strong>{service}</strong>
        <span className="mk-deploy-card__pct">{clamped}%</span>
      </div>
      <div className="mk-deploy-card__stage">{stage}</div>
      <div className="mk-deploy-card__track" role="progressbar" aria-label={service} aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
        <div className="mk-deploy-card__fill" style={{ inlineSize: `${clamped}%` }} />
      </div>
    </article>
  );
}
