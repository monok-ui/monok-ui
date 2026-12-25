'use client';

import React, { useMemo, useRef, useState, type ReactNode } from 'react';
import { isImeComposing } from '@monok-ui/dom';

export interface TextareaProps {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  label?: ReactNode;
  placeholder?: string;
  maxLength?: number;
  autoResize?: boolean;
  disabled?: boolean;
  rows?: number;
  className?: string;
}

export function Textarea({
  value,
  defaultValue = '',
  onValueChange,
  label,
  placeholder,
  maxLength,
  autoResize = true,
  disabled = false,
  rows = 3,
  className,
}: TextareaProps) {
  const [internal, setInternal] = useState(defaultValue);
  const elRef = useRef<HTMLTextAreaElement | null>(null);
  const current = value !== undefined ? value : internal;

  const handleChange = (nextRaw: string) => {
    const next = maxLength !== undefined ? nextRaw.slice(0, maxLength) : nextRaw;
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
    if (autoResize && elRef.current) {
      elRef.current.style.height = 'auto';
      elRef.current.style.height = `${elRef.current.scrollHeight}px`;
    }
  };

  return (
    <div data-scope="textarea" data-part="root" className={className} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label ? <label style={{ fontSize: 12.5, fontWeight: 600 }}>{label}</label> : null}
      <textarea
        ref={elRef}
        rows={rows}
        value={current}
        placeholder={placeholder}
        maxLength={maxLength}
        disabled={disabled}
        data-scope="textarea"
        data-part="control"
        onChange={(e) => handleChange(e.target.value)}
      />
      {maxLength !== undefined ? (
        <span style={{ fontSize: 11.5, opacity: 0.65, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
          {current.length} / {maxLength}
        </span>
      ) : null}
    </div>
  );
}

export function Tag({
  children,
  removable = false,
  onRemove,
  className,
}: {
  children?: ReactNode;
  removable?: boolean;
  onRemove?: () => void;
  className?: string;
}) {
  return (
    <span data-scope="tag" data-part="root" className={className}>
      <span>{children}</span>
      {removable ? (
        <button
          type="button"
          aria-label="Remove tag"
          onClick={onRemove}
          style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', color: 'inherit', opacity: 0.7 }}
        >
          ×
        </button>
      ) : null}
    </span>
  );
}

export function SearchBar({
  value,
  defaultValue = '',
  onValueChange,
  onSubmit,
  placeholder = '搜索…',
  shortcutHint,
  className,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (val: string) => void;
  onSubmit?: (val: string) => void;
  placeholder?: string;
  shortcutHint?: ReactNode;
  className?: string;
}) {
  const [internal, setInternal] = useState(defaultValue);
  const current = value !== undefined ? value : internal;

  const setVal = (next: string) => {
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  return (
    <div data-scope="input" data-part="field" className={className}>
      <span aria-hidden="true" style={{ opacity: 0.55 }}>⌕</span>
      <input
        type="search"
        value={current}
        placeholder={placeholder}
        data-scope="input"
        data-part="control"
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => {
          if (isImeComposing(e)) return;
          if (e.key === 'Enter') {
            e.preventDefault();
            onSubmit?.(current);
          } else if (e.key === 'Escape' && current) {
            e.preventDefault();
            setVal('');
          }
        }}
      />
      {current ? (
        <button type="button" data-scope="input" data-part="clear-trigger" onClick={() => setVal('')}>
          清除
        </button>
      ) : shortcutHint ? (
        <kbd data-scope="kbd" data-part="root">{shortcutHint}</kbd>
      ) : null}
    </div>
  );
}

export function ToggleGroup({
  items,
  type = 'single',
  value,
  defaultValue = [],
  onValueChange,
}: {
  items: Array<{ value: string; label: ReactNode; disabled?: boolean }>;
  type?: 'single' | 'multiple';
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (next: string[]) => void;
}) {
  const [internal, setInternal] = useState<string[]>(defaultValue);
  const active = value !== undefined ? value : internal;

  const toggle = (val: string) => {
    const has = active.includes(val);
    const next =
      type === 'multiple'
        ? has
          ? active.filter((v) => v !== val)
          : [...active, val]
        : has
          ? []
          : [val];
    if (value === undefined) setInternal(next);
    onValueChange?.(next);
  };

  return (
    <div role="group" data-scope="segmented" data-part="root">
      {items.map((item) => {
        const pressed = active.includes(item.value);
        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={pressed}
            disabled={item.disabled}
            data-scope="segmented"
            data-part="item"
            data-state={pressed ? 'checked' : 'unchecked'}
            onClick={() => toggle(item.value)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function RadioCardGroup({
  items,
  value,
  defaultValue,
  onValueChange,
  ariaLabel = 'Choose option',
}: {
  items: Array<{ value: string; title: ReactNode; description?: ReactNode; badge?: ReactNode }>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (val: string) => void;
  ariaLabel?: string;
}) {
  const [internal, setInternal] = useState<string | undefined>(defaultValue ?? items[0]?.value);
  const current = value !== undefined ? value : internal;

  const select = (val: string) => {
    if (value === undefined) setInternal(val);
    onValueChange?.(val);
  };

  return (
    <div role="radiogroup" aria-label={ariaLabel} style={{ display: 'grid', gap: 10 }}>
      {items.map((item) => {
        const checked = current === item.value;
        return (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={checked}
            data-scope="radio-card"
            data-part="root"
            data-checked={checked ? 'true' : 'false'}
            onClick={() => select(item.value)}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <strong style={{ fontSize: 14 }}>{item.title}</strong>
              {item.badge}
            </div>
            {item.description ? (
              <span style={{ fontSize: 12.5, opacity: 0.72 }}>{item.description}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export interface DataTableColumn<TRow> {
  key: keyof TRow & string;
  header: ReactNode;
  sortable?: boolean;
  render?: (row: TRow) => ReactNode;
}

/**
 * Lightweight sortable data table (explicitly zero chart/rich-text scope).
 */
export function DataTable<TRow extends Record<string, any>>({
  rows,
  columns,
  rowKey,
  className,
}: {
  rows: TRow[];
  columns: DataTableColumn<TRow>[];
  rowKey: (row: TRow) => string;
  className?: string;
}) {
  const [sortKey, setSortKey] = useState<(keyof TRow & string) | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const sortedRows = useMemo(() => {
    if (!sortKey) return rows;
    return [...rows].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = String(av ?? '').localeCompare(String(bv ?? ''), undefined, { numeric: true });
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [rows, sortKey, sortDir]);

  const toggleSort = (key: keyof TRow & string) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  return (
    <table data-scope="data-table" data-part="root" className={className}>
      <thead>
        <tr>
          {columns.map((col) => (
            <th
              key={col.key}
              data-scope="data-table"
              data-part="th"
              aria-sort={
                sortKey === col.key
                  ? sortDir === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none'
              }
            >
              {col.sortable ? (
                <button
                  type="button"
                  onClick={() => toggleSort(col.key)}
                  style={{ border: 0, background: 'transparent', padding: 0, font: 'inherit', color: 'inherit', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                >
                  <span>{col.header}</span>
                  <span aria-hidden="true">{sortKey === col.key ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}</span>
                </button>
              ) : (
                col.header
              )}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {sortedRows.map((row) => (
          <tr key={rowKey(row)}>
            {columns.map((col) => (
              <td key={col.key} data-scope="data-table" data-part="td">
                {col.render ? col.render(row) : String(row[col.key] ?? '')}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
