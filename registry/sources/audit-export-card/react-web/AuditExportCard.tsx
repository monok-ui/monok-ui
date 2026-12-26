import * as React from 'react';

export interface AuditExportCardProps {
  title: string;
  rowCount: number;
  format?: 'CSV' | 'JSONL';
  formulaSafe?: boolean;
  retentionLabel?: string;
  onExport?: () => void;
  disabled?: boolean;
  className?: string;
}

export function AuditExportCard({
  title,
  rowCount,
  format = 'CSV',
  formulaSafe = true,
  retentionLabel,
  onExport,
  disabled = false,
  className,
}: AuditExportCardProps): React.ReactElement {
  const safeRows = Number.isFinite(rowCount) && rowCount >= 0 ? Math.floor(rowCount) : 0;

  return (
    <article className={['mk-cm-audit', className].filter(Boolean).join(' ')}>
      <header className="mk-cm-audit-head">
        <span className="mk-cm-audit-title">{title}</span>
        <span className="mk-cm-audit-badge">
          {format}
          {format === 'CSV' && formulaSafe ? ' · Formula-safe' : ''}
        </span>
      </header>
      <div className="mk-cm-audit-meta">
        <span>{safeRows.toLocaleString()} events</span>
        {retentionLabel ? <span>{retentionLabel}</span> : null}
      </div>
      {onExport ? (
        <div className="mk-cm-audit-actions">
          <button type="button" className="mk-cm-audit-btn" disabled={disabled} onClick={onExport}>
            Export {format}
          </button>
        </div>
      ) : null}
    </article>
  );
}
