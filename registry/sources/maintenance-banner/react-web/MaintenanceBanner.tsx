import * as React from 'react';

export interface MaintenanceBannerProps {
  title: string;
  windowLabel: string;
  services: readonly string[];
  statusUrl?: string;
  className?: string;
}

export function MaintenanceBanner({
  title,
  windowLabel,
  services,
  statusUrl,
  className,
}: MaintenanceBannerProps): React.ReactElement {
  const safeHref = statusUrl && /^https:\/\//i.test(statusUrl.trim()) ? statusUrl.trim() : undefined;
  return (
    <aside
      role="status"
      className={['mk-cm-maint', className].filter(Boolean).join(' ')}
    >
      <div className="mk-cm-maint-main">
        <strong className="mk-cm-maint-title">{title}</strong>
        <span className="mk-cm-maint-window">{windowLabel}</span>
        {services.length > 0 ? (
          <div className="mk-cm-maint-tags">
            {services.map((svc) => (
              <span key={svc} className="mk-cm-maint-tag">
                {svc}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {safeHref ? (
        <a href={safeHref} target="_blank" rel="noopener noreferrer" className="mk-cm-maint-link">
          Status page
        </a>
      ) : null}
    </aside>
  );
}
