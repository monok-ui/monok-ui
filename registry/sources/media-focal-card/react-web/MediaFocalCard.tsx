import * as React from 'react';

export interface MediaFocalCardProps {
  title: string;
  caption: string;
  aspectRatio?: string;
  focalX?: number;
  focalY?: number;
  className?: string;
}

function clamp01(v: number): number {
  return Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0.5;
}

export function MediaFocalCard({
  title,
  caption,
  aspectRatio = '16 / 9',
  focalX = 0.5,
  focalY = 0.5,
  className,
}: MediaFocalCardProps): React.ReactElement {
  const xPct = `${Math.round(clamp01(focalX) * 100)}%`;
  const yPct = `${Math.round(clamp01(focalY) * 100)}%`;
  return (
    <article className={['mk-focal-card', className].filter(Boolean).join(' ')}>
      <div className="mk-focal-stage" style={{ aspectRatio }}>
        <span
          className="mk-focal-dot"
          style={{ insetInlineStart: xPct, top: yPct }}
          aria-hidden="true"
        />
      </div>
      <div className="mk-focal-copy">
        <h3 className="mk-focal-title">{title}</h3>
        <p className="mk-focal-caption">{caption}</p>
        <span className="mk-focal-pos">{`${xPct} ${yPct}`}</span>
      </div>
    </article>
  );
}
