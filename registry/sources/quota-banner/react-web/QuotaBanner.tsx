import React from 'react';
import './quota-banner.css';

export interface QuotaBannerProps {
  planName: string;
  usageLabel: string;
  upgradeLabel?: string;
  onUpgrade?: () => void;
}

export function QuotaBanner({
  planName,
  usageLabel,
  upgradeLabel = 'Upgrade plan',
  onUpgrade,
}: QuotaBannerProps) {
  return (
    <aside className="mk-cm-quota-banner" role="status">
      <div className="mk-cm-quota-banner-meta">
        <strong>{planName} quota</strong>
        <span className="mk-cm-quota-banner-sub">{usageLabel}</span>
      </div>
      {onUpgrade ? (
        <button type="button" className="mk-cm-quota-banner-btn" onClick={onUpgrade}>
          {upgradeLabel}
        </button>
      ) : null}
    </aside>
  );
}
