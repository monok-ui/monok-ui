import * as React from 'react';

export type IncidentPhase = 'investigating' | 'identified' | 'monitoring' | 'resolved';

export interface IncidentTimelineRowProps {
  phase: IncidentPhase;
  timestamp: string;
  message: string;
  className?: string;
}

const PHASE_LABELS: Record<IncidentPhase, string> = {
  investigating: 'Investigating',
  identified: 'Identified',
  monitoring: 'Monitoring',
  resolved: 'Resolved',
};

export function IncidentTimelineRow({
  phase,
  timestamp,
  message,
  className,
}: IncidentTimelineRowProps): React.ReactElement {
  return (
    <div
      role="listitem"
      data-phase={phase}
      className={['mk-cm-incident-row', className].filter(Boolean).join(' ')}
    >
      <div className="mk-cm-incident-meta">
        <span className={`mk-cm-incident-phase mk-cm-incident-phase--${phase}`}>
          {PHASE_LABELS[phase]}
        </span>
        <time className="mk-cm-incident-time">{timestamp}</time>
      </div>
      <p className="mk-cm-incident-msg">{message}</p>
    </div>
  );
}
