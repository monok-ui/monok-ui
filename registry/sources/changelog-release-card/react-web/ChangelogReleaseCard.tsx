import * as React from 'react';

export interface ChangelogReleaseCardProps {
  version: string;
  date: string;
  title: string;
  summary: string;
  tags?: readonly string[];
  className?: string;
}

export function ChangelogReleaseCard({
  version,
  date,
  title,
  summary,
  tags = [],
  className,
}: ChangelogReleaseCardProps): React.ReactElement {
  return (
    <article className={['mk-changelog-card', className].filter(Boolean).join(' ')}>
      <div className="mk-changelog-head">
        <span className="mk-changelog-version">{version}</span>
        <time className="mk-changelog-date">{date}</time>
      </div>
      <h3 className="mk-changelog-title">{title}</h3>
      <p className="mk-changelog-summary">{summary}</p>
      {tags.length > 0 ? (
        <div className="mk-changelog-tags">
          {tags.map((tag) => (
            <span key={tag} className="mk-changelog-tag">{tag}</span>
          ))}
        </div>
      ) : null}
    </article>
  );
}
