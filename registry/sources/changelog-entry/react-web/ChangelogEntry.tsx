'use client';

import * as React from 'react';

export type ChangelogCategory = 'breaking' | 'added' | 'changed' | 'fixed';

export interface ChangelogItem {
  category: ChangelogCategory;
  text: string;
  issueId?: string;
}

export interface ChangelogEntryProps {
  version: string;
  date: string;
  title?: string;
  summary?: string;
  items: readonly ChangelogItem[];
  permalink?: string;
  latest?: boolean;
  onCopyLink?: (permalink: string) => void;
  className?: string;
}

const CATEGORY_LABEL: Readonly<Record<ChangelogCategory, string>> = {
  breaking: 'Breaking',
  added: 'Added',
  changed: 'Changed',
  fixed: 'Fixed',
};

/**
 * Independent community Sculpted Solid release-notes entry card (zero core coupling).
 * Supports RTL logical CSS, forced-colors HCM, and optional permalink copy action.
 */
export function ChangelogEntry({
  version,
  date,
  title,
  summary,
  items,
  permalink,
  latest = false,
  onCopyLink,
  className,
}: ChangelogEntryProps) {
  const [copied, setCopied] = React.useState(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = () => {
    if (!permalink) return;
    onCopyLink?.(permalink);
    setCopied(true);
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopied(false), 1600);
  };

  const cls = ['mk-community-changelog', className].filter(Boolean).join(' ');

  return (
    <article className={cls} data-latest={latest ? 'true' : undefined}>
      <header className="mk-community-changelog__header">
        <div className="mk-community-changelog__meta">
          <span className="mk-community-changelog__version">{version}</span>
          {latest ? <span className="mk-community-changelog__badge">Latest</span> : null}
          <time className="mk-community-changelog__date" dateTime={date}>
            {date}
          </time>
        </div>
        {permalink ? (
          <button
            type="button"
            className="mk-community-changelog__copy"
            onClick={handleCopy}
            aria-label={copied ? `Copied link for ${version}` : `Copy link for ${version}`}
          >
            {copied ? 'Copied' : 'Copy link'}
          </button>
        ) : null}
      </header>

      {title ? <h3 className="mk-community-changelog__title">{title}</h3> : null}
      {summary ? <p className="mk-community-changelog__summary">{summary}</p> : null}

      <ul className="mk-community-changelog__list">
        {items.map((item, idx) => (
          <li
            key={`${item.category}-${idx}`}
            className="mk-community-changelog__item"
            data-category={item.category}
          >
            <span className="mk-community-changelog__tag">{CATEGORY_LABEL[item.category]}</span>
            <span className="mk-community-changelog__text">{item.text}</span>
            {item.issueId ? (
              <code className="mk-community-changelog__issue">{item.issueId}</code>
            ) : null}
          </li>
        ))}
      </ul>
    </article>
  );
}
