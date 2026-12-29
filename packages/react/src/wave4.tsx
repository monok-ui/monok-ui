'use client';

import React, { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import {
  createCountdownMachine,
  type CountdownProps as CoreCountdownProps,
} from '@monok-ui/core';
import { copyTextToClipboard } from '@monok-ui/dom';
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
  errorLabel = '复制失败',
  resetAfterMs = 1600,
  onCopy,
  onError,
  className,
}: {
  value: string;
  label?: ReactNode;
  copiedLabel?: ReactNode;
  /** Shown when the browser does not allow copying. */
  errorLabel?: ReactNode;
  resetAfterMs?: number;
  /** Called after the text was copied. */
  onCopy?: (value: string) => void;
  /** Called when the text could not be copied. */
  onError?: () => void;
  className?: string;
}) {
  const [result, setResult] = useState<{ status: 'copied' | 'error' } | null>(null);
  const attempt = useRef(0);

  useEffect(() => {
    if (!result) return;
    const id = setTimeout(() => setResult(null), resetAfterMs);
    return () => clearTimeout(id);
  }, [result, resetAfterMs]);

  // An answer that arrives after the button is gone must not change anything.
  useEffect(() => () => void (attempt.current += 1), []);

  const copy = async () => {
    const current = ++attempt.current;
    const copied = await copyTextToClipboard(value);
    if (current !== attempt.current) return;
    setResult({ status: copied ? 'copied' : 'error' });
    if (copied) onCopy?.(value);
    else onError?.();
  };
  const copied = result?.status === 'copied';

  return (
    <button
      type="button"
      data-scope="button"
      data-part="root"
      data-variant={copied ? 'primary' : 'surface'}
      data-size="sm"
      data-state={copied ? 'completed' : result ? 'error' : 'idle'}
      className={className}
      onClick={() => void copy()}
    >
      <span aria-live="polite">{copied ? copiedLabel : result ? errorLabel : label}</span>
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
