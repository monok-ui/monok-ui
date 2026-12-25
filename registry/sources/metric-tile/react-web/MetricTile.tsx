import * as React from 'react';
import './metric-tile.css';

export type MetricTrend = 'up' | 'down' | 'flat';

export interface MetricTileProps {
  label: string;
  value: string | number;
  delta?: string;
  trend?: MetricTrend;
  footnote?: string;
  className?: string;
}

/**
 * Community-authored KPI summary tile (tabular numerals, trend pill, zero charting engine).
 * Inherits Sculpted Solid `--mk-solid-*` tokens, supports RTL logical CSS & forced-colors.
 */
export function MetricTile({
  label,
  value,
  delta,
  trend = 'flat',
  footnote,
  className,
}: MetricTileProps): React.ReactElement {
  return (
    <article
      className={className ? `mk-community-metric ${className}` : 'mk-community-metric'}
      data-scope="metric-tile"
      data-trend={trend}
    >
      <div className="mk-community-metric__top">
        <span className="mk-community-metric__label">{label}</span>
        {delta ? (
          <span className="mk-community-metric__delta" data-trend={trend}>
            <span aria-hidden="true">{trend === 'up' ? '↑ ' : trend === 'down' ? '↓ ' : '• '}</span>
            {delta}
          </span>
        ) : null}
      </div>
      <div className="mk-community-metric__value">{value}</div>
      {footnote ? <p className="mk-community-metric__note">{footnote}</p> : null}
    </article>
  );
}
