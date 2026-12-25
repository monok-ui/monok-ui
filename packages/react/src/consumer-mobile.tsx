'use client';

import React, { useEffect, useId, type ReactNode } from 'react';
import { bindDialogDocumentEffects } from '@monok-ui/dom';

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

export interface ActionSheetOption {
  id: string;
  label: string;
  destructive?: boolean;
  disabled?: boolean;
}

/**
 * Unified Web/fallback ActionSheet matching `MonokNativeCore`'s data-driven ActionSheet API.
 * On RN / uni-app App targets, apps invoke `presentNativeActionSheet` from `@monok-ui/rn-native`
 * or `uni_modules/monok-native-services`; Web falls back cleanly to this sculpted bottom sheet.
 */
export function ActionSheet({
  open,
  title,
  message,
  items,
  cancelLabel = '取消',
  onSelect,
  onOpenChange,
}: {
  open: boolean;
  title?: ReactNode;
  message?: ReactNode;
  items: ActionSheetOption[];
  cancelLabel?: ReactNode;
  onSelect: (id: string) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const layerId = useId();
  useEffect(() => {
    return bindDialogDocumentEffects({
      id: `mk-actionsheet-${layerId}`,
      open,
      closeOnEscape: true,
      onEscape: () => onOpenChange(false),
    });
  }, [layerId, open, onOpenChange]);

  if (!open) return null;

  return (
    <div
      data-scope="dialog"
      data-part="backdrop"
      data-presentation="sheet"
      data-state="open"
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        data-scope="dialog"
        data-part="content"
        data-presentation="sheet"
        style={{ padding: 0, overflow: 'hidden' }}
      >
        {title || message ? (
          <div style={{ padding: '14px 16px 10px', textAlign: 'center', borderBottom: '1px solid var(--mk-solid-hairline)' }}>
            {title ? <strong style={{ display: 'block', fontSize: 13 }}>{title}</strong> : null}
            {message ? <span style={{ display: 'block', marginTop: 3, fontSize: 12, opacity: 0.7 }}>{message}</span> : null}
          </div>
        ) : null}
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={item.disabled}
            data-scope="action-sheet"
            data-part="item"
            data-destructive={item.destructive ? 'true' : undefined}
            onClick={() => {
              onSelect(item.id);
              onOpenChange(false);
            }}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          data-scope="action-sheet"
          data-part="item"
          style={{ fontWeight: 700, borderTop: '6px solid var(--mk-solid-canvas)' }}
          onClick={() => onOpenChange(false)}
        >
          {cancelLabel}
        </button>
      </div>
    </div>
  );
}
