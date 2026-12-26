'use client';

import { type ReactNode } from 'react';

export * from './popover.js';
export * from './tooltip.js';
export * from './progress.js';
export * from './avatar.js';
export * from './alert.js';

export function AlertBanner({
  tone = 'neutral',
  title,
  description,
  action,
  className,
}: {
  tone?: 'neutral' | 'info' | 'success';
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div role="status" data-scope="alert" data-part="root" data-tone={tone} className={className}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <strong style={{ display: 'block', fontSize: 13.5 }}>{title}</strong>
        {description ? (
          <span style={{ display: 'block', marginTop: 2, opacity: 0.78 }}>{description}</span>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function Steps({
  items,
  currentIndex,
}: {
  items: Array<{ id: string; label: string }>;
  currentIndex: number;
}) {
  return (
    <ol
      data-scope="steps"
      data-part="root"
      style={{ listStyle: 'none', padding: 0, margin: 0, flexWrap: 'wrap' }}
    >
      {items.map((item, idx) => {
        const state = idx < currentIndex ? 'done' : idx === currentIndex ? 'active' : 'pending';
        return (
          <li
            key={item.id}
            aria-current={idx === currentIndex ? 'step' : undefined}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
          >
            <span data-scope="steps" data-part="dot" data-state={state}>
              {state === 'done' ? '✓' : idx + 1}
            </span>
            <span style={{ fontSize: 13, fontWeight: state === 'active' ? 600 : 500 }}>
              {item.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
