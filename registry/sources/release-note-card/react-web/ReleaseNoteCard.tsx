import * as React from 'react';

export interface ReleaseNoteHighlight {
  readonly kind: 'added' | 'fixed' | 'security';
  readonly text: string;
}

export interface ReleaseNoteCardProps {
  version: string;
  date: string;
  title: string;
  highlights: readonly ReleaseNoteHighlight[];
  className?: string;
}

const KIND_LABELS: Record<ReleaseNoteHighlight['kind'], string> = {
  added: 'Added',
  fixed: 'Fixed',
  security: 'Security',
};

export function ReleaseNoteCard({
  version,
  date,
  title,
  highlights,
  className,
}: ReleaseNoteCardProps): React.ReactElement {
  return (
    <article className={['mk-cm-release', className].filter(Boolean).join(' ')}>
      <header className="mk-cm-release-head">
        <span className="mk-cm-release-version">{version}</span>
        <time className="mk-cm-release-date" dateTime={date}>
          {date}
        </time>
      </header>
      <h3 className="mk-cm-release-title">{title}</h3>
      <ul className="mk-cm-release-list">
        {highlights.map((item, index) => (
          <li key={`${item.kind}-${index}`} className="mk-cm-release-item">
            <span className={`mk-cm-release-badge mk-cm-release-badge--${item.kind}`}>
              {KIND_LABELS[item.kind]}
            </span>
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
