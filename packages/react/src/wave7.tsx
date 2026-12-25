'use client';

import React, { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  createCarouselMachine,
  createCascaderMachine,
  createTourMachine,
  createTreeViewMachine,
  type CarouselProps as CoreCarouselProps,
  type CascaderProps as CoreCascaderProps,
  type TourProps as CoreTourProps,
  type TreeViewProps as CoreTreeViewProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

/**
 * NumberFlow (tabular Intl.NumberFormat metric display with reduced-motion-safe layout).
 */
export function NumberFlow({
  value,
  locale = 'en-US',
  prefix,
  suffix,
  maximumFractionDigits = 2,
  className,
}: {
  value: number;
  locale?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  maximumFractionDigits?: number;
  className?: string;
}) {
  const formatted = useMemo(() => {
    const safe = Number.isFinite(value) ? value : 0;
    try {
      return new Intl.NumberFormat(locale, { maximumFractionDigits }).format(safe);
    } catch {
      return String(safe);
    }
  }, [value, locale, maximumFractionDigits]);

  return (
    <span
      data-scope="number-flow"
      data-part="root"
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'baseline',
        fontVariantNumeric: 'tabular-nums',
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {prefix ? <span data-part="prefix">{prefix}</span> : null}
      <span data-part="value">{formatted}</span>
      {suffix ? <span data-part="suffix">{suffix}</span> : null}
    </span>
  );
}

export function TreeView({ className, ...coreProps }: CoreTreeViewProps & { className?: string }) {
  const [snapshot, send] = useMachine(createTreeViewMachine, coreProps);
  const itemRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const keyboardNavRef = useRef(false);

  useEffect(() => {
    if (!keyboardNavRef.current || !snapshot.focusedId) return;
    keyboardNavRef.current = false;
    itemRefs.current.get(snapshot.focusedId)?.focus();
  }, [snapshot.focusedId]);

  return (
    <ul role="tree" data-scope="tree-view" data-part="root" className={className} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {snapshot.visibleNodes.map((node) => {
        const selected = snapshot.selectedId === node.id;
        return (
          <li
            key={node.id}
            role="treeitem"
            aria-level={node.depth + 1}
            aria-expanded={node.hasChildren ? node.expanded : undefined}
            aria-selected={selected}
            aria-disabled={node.disabled ? 'true' : undefined}
            data-scope="tree-view"
            data-part="item"
            style={{ paddingInlineStart: node.depth * 16 + 4 }}
          >
            <button
              ref={(el) => {
                if (el) itemRefs.current.set(node.id, el);
                else itemRefs.current.delete(node.id);
              }}
              type="button"
              disabled={node.disabled}
              data-selected={selected ? 'true' : undefined}
              onClick={() => {
                keyboardNavRef.current = false;
                if (node.hasChildren) send({ type: 'TOGGLE', id: node.id });
                send({ type: 'SELECT', id: node.id });
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); keyboardNavRef.current = true; send({ type: 'NAVIGATE', direction: 'next' }); }
                else if (e.key === 'ArrowUp') { e.preventDefault(); keyboardNavRef.current = true; send({ type: 'NAVIGATE', direction: 'prev' }); }
                else if (e.key === 'ArrowRight') { e.preventDefault(); keyboardNavRef.current = true; send({ type: 'NAVIGATE', direction: 'in' }); }
                else if (e.key === 'ArrowLeft') { e.preventDefault(); keyboardNavRef.current = true; send({ type: 'NAVIGATE', direction: 'out' }); }
                else if (e.key === 'Home') { e.preventDefault(); keyboardNavRef.current = true; send({ type: 'NAVIGATE', direction: 'first' }); }
                else if (e.key === 'End') { e.preventDefault(); keyboardNavRef.current = true; send({ type: 'NAVIGATE', direction: 'last' }); }
              }}
              style={{ border: 0, background: selected ? 'var(--mk-solid-well, #F1F3F6)' : 'transparent', padding: '5px 8px', borderRadius: 8, width: '100%', textAlign: 'start', cursor: 'pointer', display: 'flex', gap: 6, alignItems: 'center' }}
            >
              <span aria-hidden="true" style={{ width: 12, fontSize: 10 }}>
                {node.hasChildren ? (node.expanded ? '▾' : '▸') : ''}
              </span>
              <span>{node.label}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function Carousel({
  slides,
  className,
  ...coreProps
}: Omit<CoreCarouselProps, 'count'> & { slides: ReactNode[]; className?: string }) {
  const [snapshot, send] = useMachine(createCarouselMachine, {
    ...coreProps,
    count: slides.length,
  });

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      data-scope="carousel"
      data-part="root"
      className={className}
      style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 10 }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') send({ type: 'NEXT' });
        else if (e.key === 'ArrowLeft') send({ type: 'PREV' });
      }}
    >
      <div data-part="viewport" style={{ overflow: 'hidden', borderRadius: 'var(--mk-solid-radius-card, 18px)' }}>
        <div data-part="slide" aria-live="polite">
          {slides[snapshot.index] ?? null}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <button type="button" aria-label="Previous slide" disabled={!snapshot.canPrev} onClick={() => send({ type: 'PREV' })} data-scope="pagination" data-part="btn">‹</button>
        <div role="tablist" style={{ display: 'flex', gap: 6 }}>
          {slides.map((_s, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-label={`Slide ${i + 1}`}
              aria-selected={snapshot.index === i}
              onClick={() => send({ type: 'GO_TO', index: i })}
              style={{
                width: snapshot.index === i ? 18 : 7,
                height: 7,
                padding: 0,
                border: 0,
                borderRadius: 9999,
                cursor: 'pointer',
                background: snapshot.index === i ? 'var(--mk-solid-action-background, #0062D6)' : 'var(--mk-solid-hairline, rgba(17,19,24,0.2))',
              }}
            />
          ))}
        </div>
        <button type="button" aria-label="Next slide" disabled={!snapshot.canNext} onClick={() => send({ type: 'NEXT' })} data-scope="pagination" data-part="btn">›</button>
      </div>
    </div>
  );
}

export function Cascader({ className, ...coreProps }: CoreCascaderProps & { className?: string }) {
  const [snapshot, send] = useMachine(createCascaderMachine, coreProps);

  return (
    <div data-scope="cascader" data-part="root" className={className} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ fontSize: 12.5, opacity: 0.78 }}>
        {snapshot.labels.length > 0 ? snapshot.labels.join(' / ') : '请选择…'}
      </div>
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
        {snapshot.columns.map((col, level) => (
          <div key={level} role="listbox" style={{ minWidth: 132, display: 'flex', flexDirection: 'column', gap: 2 }}>
            {col.map((opt) => {
              const selected = snapshot.path[level] === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={opt.disabled}
                  onClick={() => send({ type: 'SELECT_AT', level, value: opt.value })}
                  style={{
                    border: 0,
                    background: selected ? 'var(--mk-solid-well, #F1F3F6)' : 'transparent',
                    padding: '6px 10px',
                    borderRadius: 8,
                    textAlign: 'start',
                    fontWeight: selected ? 600 : 400,
                    cursor: 'pointer',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

export function Tour({ className, ...coreProps }: CoreTourProps & { className?: string }) {
  const [snapshot, send] = useMachine(createTourMachine, coreProps);
  if (!snapshot.open || !snapshot.currentStep) return null;

  return (
    <aside
      role="dialog"
      aria-label={snapshot.currentStep.title}
      data-scope="tour"
      data-part="root"
      className={className}
      style={{
        padding: 16,
        borderRadius: 'var(--mk-solid-radius-card, 18px)',
        background: 'var(--mk-solid-surface, #FFFFFF)',
        boxShadow: '0 20px 44px -12px rgba(15,23,42,0.24), inset 0 0 0 1px var(--mk-solid-hairline, rgba(17,19,24,0.1))',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ fontSize: 14 }}>{snapshot.currentStep.title}</strong>
        <span style={{ fontSize: 11.5, opacity: 0.6, fontVariantNumeric: 'tabular-nums' }}>
          {snapshot.stepIndex + 1} / {snapshot.totalSteps}
        </span>
      </div>
      <p style={{ margin: 0, fontSize: 12.5, opacity: 0.78 }}>{snapshot.currentStep.description}</p>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
        <button type="button" onClick={() => send({ type: 'SKIP' })} data-scope="button" data-part="root" data-variant="surface" data-size="sm">跳过</button>
        <div style={{ display: 'flex', gap: 6 }}>
          {!snapshot.isFirst ? (
            <button type="button" onClick={() => send({ type: 'PREV' })} data-scope="button" data-part="root" data-variant="surface" data-size="sm">上一步</button>
          ) : null}
          <button type="button" onClick={() => send({ type: 'NEXT' })} data-scope="button" data-part="root" data-variant="primary" data-size="sm">
            {snapshot.isLast ? '完成' : '下一步'}
          </button>
        </div>
      </div>
    </aside>
  );
}

export function Descriptions({
  items,
  columns = 2,
  className,
}: {
  items: Array<{ label: ReactNode; value: ReactNode }>;
  columns?: number;
  className?: string;
}) {
  return (
    <dl
      data-scope="descriptions"
      data-part="root"
      className={className}
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${Math.max(1, columns)}, minmax(0, 1fr))`,
        gap: '12px 18px',
        margin: 0,
      }}
    >
      {items.map((item, idx) => (
        <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <dt style={{ fontSize: 11.5, opacity: 0.62 }}>{item.label}</dt>
          <dd style={{ margin: 0, fontSize: 13.5, fontWeight: 600 }}>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Plain monospace copyable CodeBlock host (zero rich-text WYSIWYG / syntax-engine bloat).
 */
export function CodeBlock({
  code,
  label,
  className,
}: {
  code: string;
  label?: ReactNode;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  return (
    <div
      data-scope="code-block"
      data-part="root"
      className={className}
      style={{
        borderRadius: 14,
        background: 'var(--mk-solid-well, #F3F4F8)',
        boxShadow: 'inset 0 0 0 1px var(--mk-solid-hairline, rgba(17,19,24,0.1))',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 12px', borderBottom: '1px solid var(--mk-solid-hairline, rgba(17,19,24,0.08))' }}>
        <span style={{ fontSize: 11.5, opacity: 0.65 }}>{label ?? 'snippet'}</span>
        <button
          type="button"
          onClick={() => {
            if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
              void navigator.clipboard.writeText(code).catch(() => {});
            }
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          }}
          style={{ border: 0, background: 'transparent', cursor: 'pointer', fontSize: 11.5, fontWeight: 600 }}
        >
          {copied ? '已复制 ✓' : '复制'}
        </button>
      </div>
      <pre style={{ margin: 0, padding: '12px 14px', overflowX: 'auto', fontSize: 12.5, fontFamily: 'ui-monospace, SFMono-Regular, monospace' }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function AspectRatio({
  ratio = 16 / 9,
  className,
  children,
}: {
  ratio?: number;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      data-scope="aspect-ratio"
      data-part="root"
      className={className}
      style={{ position: 'relative', width: '100%', aspectRatio: String(ratio > 0 ? ratio : 16 / 9), overflow: 'hidden' }}
    >
      {children}
    </div>
  );
}

export function PasswordInput({
  value,
  defaultValue = '',
  placeholder = '输入密码…',
  onValueChange,
  className,
}: {
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  onValueChange?: (val: string) => void;
  className?: string;
}) {
  const [internal, setInternal] = useState(defaultValue);
  const [visible, setVisible] = useState(false);
  const current = value !== undefined ? value : internal;

  return (
    <div data-scope="input" data-part="field" className={className}>
      <input
        type={visible ? 'text' : 'password'}
        value={current}
        placeholder={placeholder}
        data-scope="input"
        data-part="control"
        onChange={(e) => {
          if (value === undefined) setInternal(e.target.value);
          onValueChange?.(e.target.value);
        }}
      />
      <button
        type="button"
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        data-scope="input"
        data-part="clear-trigger"
        onClick={() => setVisible((v) => !v)}
      >
        {visible ? '隐藏' : '显示'}
      </button>
    </div>
  );
}

export function Banner({
  title,
  action,
  onClose,
  className,
}: {
  title: ReactNode;
  action?: ReactNode;
  onClose?: () => void;
  className?: string;
}) {
  const [closed, setClosed] = useState(false);
  if (closed) return null;

  return (
    <div
      role="region"
      aria-label="Announcement"
      data-scope="banner"
      data-part="root"
      className={className}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        padding: '10px 16px',
        background: 'var(--mk-solid-ink-bottom, #111318)',
        color: 'var(--mk-solid-ink-foreground, #FFFFFF)',
        fontSize: 13,
      }}
    >
      <span style={{ flex: 1, minWidth: 0 }}>{title}</span>
      {action}
      {onClose ? (
        <button
          type="button"
          aria-label="Close banner"
          onClick={() => {
            setClosed(true);
            onClose();
          }}
          style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', fontSize: 16 }}
        >
          ×
        </button>
      ) : null}
    </div>
  );
}
