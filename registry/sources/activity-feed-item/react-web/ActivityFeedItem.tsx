'use client';

import * as React from 'react';
import './activity-feed-item.css';

export type ActivityTone = 'neutral' | 'success' | 'warning' | 'danger';

export interface ActivityFeedItemProps {
  actor: string;
  initials?: string;
  avatarColor?: string;
  action: string;
  target?: string;
  timestamp: string;
  tone?: ActivityTone;
  detail?: string;
  className?: string;
}

function defaultInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return Array.from(parts[0]!).slice(0, 2).join('').toUpperCase();
  return `${Array.from(parts[0]!)[0] ?? ''}${Array.from(parts[parts.length - 1]!)[0] ?? ''}`.toUpperCase();
}

/**
 * Independent MIT community template: zero-blur activity feed row with
 * Unicode-safe initials avatar, RTL logical CSS, and forced-colors support.
 */
export function ActivityFeedItem({
  actor,
  initials,
  avatarColor = '#1d4ed8',
  action,
  target,
  timestamp,
  tone = 'neutral',
  detail,
  className,
}: ActivityFeedItemProps): React.ReactElement {
  const badgeText = initials ?? defaultInitials(actor);

  return (
    <article
      className={className ? `mk-community-activity ${className}` : 'mk-community-activity'}
      data-tone={tone}
    >
      <span
        className="mk-community-activity__avatar"
        aria-hidden="true"
        style={{ backgroundColor: avatarColor }}
      >
        {badgeText}
      </span>
      <div className="mk-community-activity__body">
        <div className="mk-community-activity__headline">
          <strong className="mk-community-activity__actor">{actor}</strong>{' '}
          <span className="mk-community-activity__action">{action}</span>
          {target ? (
            <>
              {' '}
              <span className="mk-community-activity__target">{target}</span>
            </>
          ) : null}
          <time className="mk-community-activity__time">{timestamp}</time>
        </div>
        {detail ? <p className="mk-community-activity__detail">{detail}</p> : null}
      </div>
    </article>
  );
}
