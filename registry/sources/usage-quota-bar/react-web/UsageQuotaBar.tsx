import React from 'react';
import './usage-quota-bar.css';

export interface UsageQuotaBarProps {
  label: string;
  used: number;
  limit: number;
  unit?: string;
  periodLabel?: string;
  upgradeLabel?: string;
  onUpgrade?: () => void;
}

export function UsageQuotaBar({
  label,
  used,
  limit,
  unit = '',
  periodLabel,
  upgradeLabel = 'Upgrade plan',
  onUpgrade,
}: UsageQuotaBarProps) {
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 1;
  const safeUsed = Number.isFinite(used) ? Math.max(0, used) : 0;
  const pct = Math.min(100, Math.round((safeUsed / safeLimit) * 100));
  const tone = pct >= 90 ? 'danger' : pct >= 75 ? 'warning' : 'normal';

  return (
    <section className="mk-cm-quota" data-tone={tone} aria-label={label}>
      <div className="mk-cm-quota-head">
        <span className="mk-cm-quota-label">{label}</span>
        <span className="mk-cm-quota-value">
          {safeUsed.toLocaleString()} / {safeLimit.toLocaleString()}
          {unit ? ` ${unit}` : ''} ({pct}%)
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={safeLimit}
        aria-valuenow={Math.min(safeUsed, safeLimit)}
        aria-label={label}
        className="mk-cm-quota-track"
      >
        <div
          className="mk-cm-quota-fill"
          data-tone={tone}
          style={{ inlineSize: `${pct}%` }}
        />
      </div>
      <div className="mk-cm-quota-foot">
        <span className="mk-cm-quota-period">{periodLabel ?? 'Current billing cycle'}</span>
        {onUpgrade ? (
          <button type="button" className="mk-cm-quota-btn" onClick={onUpgrade}>
            {upgradeLabel}
          </button>
        ) : null}
      </div>
    </section>
  );
}
