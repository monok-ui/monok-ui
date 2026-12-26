'use client';

import React, { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import {
  createCountdownMachine,
  type CountdownProps as CoreCountdownProps,
} from '@monok-ui/core';
import { copyTextToClipboard, isImeComposing } from '@monok-ui/dom';
import { useMachine } from './use-machine.js';
export * from './file-upload.js';
export * from './hover-card.js';

export interface CountDownProps extends CoreCountdownProps {
  className?: string;
}

export function CountDown({ className, intervalMs = 1000, ...coreProps }: CountDownProps) {
  const [snapshot, send] = useMachine(createCountdownMachine, { ...coreProps, intervalMs });

  useEffect(() => {
    if (!snapshot.running || snapshot.completed) return;
    const step = Math.max(25, intervalMs);
    const id = setInterval(() => {
      send({ type: 'TICK', elapsedMs: step });
    }, step);
    return () => clearInterval(id);
  }, [snapshot.running, snapshot.completed, intervalMs, send]);

  return (
    <span
      role="timer"
      aria-live="off"
      data-scope="countdown"
      data-part="root"
      data-running={snapshot.running ? 'true' : 'false'}
      data-completed={snapshot.completed ? 'true' : 'false'}
      className={className}
    >
      {snapshot.formatted}
    </span>
  );
}

export function NoticeBar({
  text,
  tone = 'info',
  closable = false,
  onClose,
  className,
}: {
  text: ReactNode;
  tone?: 'info' | 'warning';
  closable?: boolean;
  onClose?: () => void;
  className?: string;
}) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div
      role={tone === 'warning' ? 'alert' : 'status'}
      data-scope="notice-bar"
      data-part="root"
      data-tone={tone}
      className={className}
    >
      <span aria-hidden="true">{tone === 'warning' ? '!' : 'i'}</span>
      <span style={{ flex: 1, minWidth: 0 }}>{text}</span>
      {closable ? (
        <button
          type="button"
          aria-label="Dismiss notice"
          onClick={() => {
            setDismissed(true);
            onClose?.();
          }}
          style={{ border: 0, background: 'transparent', cursor: 'pointer', color: 'inherit', padding: '0 4px' }}
        >
          ×
        </button>
      ) : null}
    </div>
  );
}

export function Result({
  status = 'info',
  title,
  description,
  extra,
  className,
}: {
  status?: 'success' | 'error' | 'info' | 'empty';
  title: ReactNode;
  description?: ReactNode;
  extra?: ReactNode;
  className?: string;
}) {
  const glyph = status === 'success' ? '✓' : status === 'error' ? '!' : status === 'empty' ? '∅' : 'i';
  return (
    <section
      role="status"
      data-scope="result"
      data-part="root"
      data-status={status}
      className={className}
    >
      <div data-scope="result" data-part="icon" aria-hidden="true">
        {glyph}
      </div>
      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{title}</h3>
      {description ? (
        <p style={{ margin: 0, fontSize: 13, opacity: 0.72, maxWidth: 340 }}>{description}</p>
      ) : null}
      {extra ? <div style={{ marginTop: 8 }}>{extra}</div> : null}
    </section>
  );
}

export function Price({
  value,
  currency = '¥',
  decimals = 2,
  className,
}: {
  value: number;
  currency?: string;
  decimals?: number;
  className?: string;
}) {
  const safe = Number.isFinite(value) ? value : 0;
  const fixed = Math.abs(safe).toFixed(Math.max(0, decimals));
  const [integerPart = '0', decimalPart] = fixed.split('.');
  const formattedInt = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  return (
    <span data-scope="price" data-part="root" className={className}>
      {safe < 0 ? <span>-</span> : null}
      <span data-scope="price" data-part="symbol">
        {currency}
      </span>
      <span data-scope="price" data-part="integer">
        {formattedInt}
      </span>
      {decimalPart !== undefined ? (
        <span data-scope="price" data-part="decimal">
          .{decimalPart}
        </span>
      ) : null}
    </span>
  );
}

export interface AvatarGroupItem {
  id: string;
  label: string;
}

export function AvatarGroup({
  items,
  max = 4,
  className,
}: {
  items: AvatarGroupItem[];
  max?: number;
  className?: string;
}) {
  const limit = Math.max(1, max);
  const visible = items.slice(0, limit);
  const overflow = Math.max(0, items.length - visible.length);

  return (
    <div
      role="group"
      aria-label={`${items.length} avatars`}
      data-scope="avatar-group"
      data-part="root"
      className={className}
    >
      {visible.map((item) => (
        <span key={item.id} title={item.label} data-scope="avatar-group" data-part="item">
          {item.label.slice(0, 2).toUpperCase()}
        </span>
      ))}
      {overflow > 0 ? (
        <span data-scope="avatar-group" data-part="item" aria-label={`${overflow} more`}>
          +{overflow}
        </span>
      ) : null}
    </div>
  );
}

export function CopyButton({
  value,
  label = '复制',
  copiedLabel = '已复制 ✓',
  resetAfterMs = 1600,
  onCopy,
  className,
}: {
  value: string;
  label?: ReactNode;
  copiedLabel?: ReactNode;
  resetAfterMs?: number;
  onCopy?: (value: string) => void;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = setTimeout(() => setCopied(false), resetAfterMs);
    return () => clearTimeout(id);
  }, [copied, resetAfterMs]);

  return (
    <button
      type="button"
      data-scope="button"
      data-part="root"
      data-variant={copied ? 'primary' : 'surface'}
      data-size="sm"
      data-state={copied ? 'completed' : 'idle'}
      className={className}
      onClick={() => {
        void copyTextToClipboard(value);
        setCopied(true);
        onCopy?.(value);
      }}
    >
      {copied ? copiedLabel : label}
    </button>
  );
}

export function Watermark({
  text,
  opacity = 0.08,
  children,
  className,
}: {
  text: string;
  opacity?: number;
  children?: ReactNode;
  className?: string;
}) {
  const safeText = text.replace(/[<>&"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="120"><text x="16" y="72" fill="rgba(17,19,24,${opacity})" font-size="14" font-family="system-ui,sans-serif" transform="rotate(-22 90 60)">${safeText}</text></svg>`;
  const bg = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;

  return (
    <div data-scope="watermark" data-part="root" className={className}>
      {children}
      <div
        aria-hidden="true"
        data-scope="watermark"
        data-part="overlay"
        style={{ backgroundImage: bg, backgroundRepeat: 'repeat' }}
      />
    </div>
  );
}

export function Fab({
  actions,
  ariaLabel = 'Quick actions',
  className,
}: {
  actions: Array<{ id: string; label: ReactNode; onSelect: () => void }>;
  ariaLabel?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div
      data-scope="fab"
      data-part="root"
      className={className}
      onKeyDown={(e) => {
        if (isImeComposing(e.nativeEvent)) return;
        if (e.key === 'Escape' && open) {
          e.preventDefault();
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        data-scope="fab"
        data-part="trigger"
        onClick={() => setOpen((v) => !v)}
      >
        {open ? '×' : '+'}
      </button>
      {open ? (
        <div role="menu" style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
          {actions.map((action) => (
            <button
              key={action.id}
              type="button"
              role="menuitem"
              data-scope="button"
              data-part="root"
              data-variant="surface"
              data-size="sm"
              onClick={() => {
                action.onSelect();
                setOpen(false);
              }}
            >
              {action.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Timeline({
  items,
  className,
}: {
  items: Array<{ id: string; title: ReactNode; timestamp?: ReactNode; description?: ReactNode }>;
  className?: string;
}) {
  return (
    <ol data-scope="timeline" data-part="root" className={className}>
      {items.map((item) => (
        <li key={item.id} data-scope="timeline" data-part="item">
          <span data-scope="timeline" data-part="dot" aria-hidden="true" />
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <strong style={{ fontSize: 13.5 }}>{item.title}</strong>
              {item.timestamp ? (
                <span style={{ fontSize: 11.5, opacity: 0.6, fontVariantNumeric: 'tabular-nums' }}>
                  {item.timestamp}
                </span>
              ) : null}
            </div>
            {item.description ? (
              <p style={{ margin: '2px 0 0', fontSize: 12.5, opacity: 0.76 }}>{item.description}</p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function FormField({
  label,
  description,
  error,
  required = false,
  children,
  className,
}: {
  label: ReactNode;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  children: (controlProps: {
    id: string;
    'aria-invalid'?: true;
    'aria-describedby'?: string;
    'aria-required'?: true;
  }) => ReactNode;
  className?: string;
}) {
  const controlId = useId();
  const descId = useId();
  const errorId = useId();
  const describedBy = [description ? descId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ');

  return (
    <div data-scope="form-field" data-part="root" className={className}>
      <label htmlFor={controlId} style={{ fontSize: 12.5, fontWeight: 600 }}>
        {label}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {children({
        id: controlId,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy || undefined,
        'aria-required': required ? true : undefined,
      })}
      {description ? (
        <span id={descId} style={{ fontSize: 12, opacity: 0.68 }}>
          {description}
        </span>
      ) : null}
      {error ? (
        <span id={errorId} role="alert" data-scope="form-field" data-part="error">
          {error}
        </span>
      ) : null}
    </div>
  );
}
