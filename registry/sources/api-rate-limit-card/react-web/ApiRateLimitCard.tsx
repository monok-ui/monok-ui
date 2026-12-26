import * as React from 'react';

export interface ApiRateLimitCardProps {
  endpoint: string;
  used: number;
  limit: number;
  resetLabel: string;
  burstCap?: number;
  className?: string;
}

export function ApiRateLimitCard({
  endpoint,
  used,
  limit,
  resetLabel,
  burstCap,
  className,
}: ApiRateLimitCardProps): React.ReactElement {
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 1;
  const safeUsed = Number.isFinite(used) && used > 0 ? used : 0;
  const pct = Math.min(100, Math.round((safeUsed / safeLimit) * 100));

  return (
    <article className={['mk-cm-rl', className].filter(Boolean).join(' ')}>
      <header className="mk-cm-rl-head">
        <code className="mk-cm-rl-endpoint">{endpoint}</code>
        {burstCap !== undefined ? <span className="mk-cm-rl-burst">Burst {burstCap}/s</span> : null}
      </header>
      <div className="mk-cm-rl-nums">
        <span>
          {safeUsed.toLocaleString()} / {safeLimit.toLocaleString()} ({pct}%)
        </span>
        <span className="mk-cm-rl-reset">Resets {resetLabel}</span>
      </div>
      <div role="progressbar" aria-label={endpoint} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} className="mk-cm-rl-track">
        <div className="mk-cm-rl-fill" style={{ '--mk-rl-pct': `${pct}%` } as React.CSSProperties} />
      </div>
    </article>
  );
}
