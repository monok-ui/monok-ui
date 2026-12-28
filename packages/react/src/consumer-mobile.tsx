'use client';

import React, { type ReactNode } from 'react';

export interface FloatingDockItem {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
}

export function FloatingDock({
  items,
  activeId,
  onSelect,
  ariaLabel = 'Primary navigation',
  className,
}: {
  items: FloatingDockItem[];
  activeId: string;
  onSelect: (id: string) => void;
  ariaLabel?: string;
  className?: string;
}) {
  return (
    <nav aria-label={ariaLabel} data-scope="floating-dock" data-part="root" className={className}>
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            aria-current={active ? 'page' : undefined}
            data-scope="floating-dock"
            data-part="item"
            onClick={() => onSelect(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function TicketCard({
  header,
  footer,
  className,
  children,
}: {
  header?: ReactNode;
  footer?: ReactNode;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <article data-scope="ticket-card" data-part="root" className={className}>
      {header ? <div style={{ padding: '16px 18px 12px' }}>{header}</div> : null}
      <div style={{ padding: '0 18px 14px' }}>{children}</div>
      {footer ? (
        <>
          <div data-scope="ticket-card" data-part="perforation" aria-hidden="true" />
          <div style={{ padding: '12px 18px 15px' }}>{footer}</div>
        </>
      ) : null}
    </article>
  );
}
