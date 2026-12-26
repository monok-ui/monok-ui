import * as React from 'react';

export type UptimeStatus = 'operational' | 'degraded' | 'outage';

export interface UptimeDay {
  readonly label: string;
  readonly status: UptimeStatus;
}

export interface SlaUptimeStripProps {
  serviceName: string;
  uptimePercent: string;
  days: readonly UptimeDay[];
  className?: string;
}

/**
 * Discrete semantic CSS uptime status pills (NOT a charting/data-viz engine).
 */
export function SlaUptimeStrip({
  serviceName,
  uptimePercent,
  days,
  className,
}: SlaUptimeStripProps): React.ReactElement {
  return (
    <section
      aria-label={`${serviceName} uptime ${uptimePercent}`}
      className={['mk-cm-sla', className].filter(Boolean).join(' ')}
    >
      <div className="mk-cm-sla-head">
        <span className="mk-cm-sla-name">{serviceName}</span>
        <span className="mk-cm-sla-pct">{uptimePercent}</span>
      </div>
      <div role="list" className="mk-cm-sla-pills">
        {days.map((day, index) => (
          <span
            key={`${day.label}-${index}`}
            role="listitem"
            data-status={day.status}
            aria-label={`${day.label}: ${day.status}`}
            className="mk-cm-sla-pill"
          />
        ))}
      </div>
    </section>
  );
}
