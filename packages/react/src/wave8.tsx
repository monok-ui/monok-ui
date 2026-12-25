'use client';

import React, { useRef, useState, type ReactNode } from 'react';
import {
  applyMentionReplacement,
  createTransferMachine,
  detectActiveMention,
  resolveDateRangePreset,
  type DateRangePresetKey,
  type IsoDateRange,
  type TransferProps as CoreTransferProps,
} from '@monok-ui/core';
import { useMachine } from './use-machine.js';

export function Transfer({ className, ...coreProps }: CoreTransferProps & { className?: string }) {
  const [snapshot, send] = useMachine(createTransferMachine, coreProps);

  return (
    <div
      data-scope="transfer"
      data-part="root"
      className={className}
      style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, alignItems: 'center' }}
    >
      <div role="list" aria-label="Source items" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 10, borderRadius: 14, boxShadow: 'inset 0 0 0 1px var(--mk-solid-hairline, rgba(17,19,24,0.12))' }}>
        {snapshot.sourceItems.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={item.disabled}
            onClick={() => send({ type: 'MOVE_TO_TARGET', ids: [item.id] })}
            style={{ border: 0, background: 'var(--mk-solid-well, #F3F4F8)', padding: '6px 10px', borderRadius: 8, textAlign: 'start', cursor: 'pointer' }}
          >
            {item.label} →
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        <button type="button" aria-label="Move all to target" data-scope="pagination" data-part="btn" onClick={() => send({ type: 'MOVE_ALL_TO_TARGET' })}>»</button>
        <button type="button" aria-label="Move all to source" data-scope="pagination" data-part="btn" onClick={() => send({ type: 'MOVE_ALL_TO_SOURCE' })}>«</button>
      </div>
      <div role="list" aria-label="Target items" style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 10, borderRadius: 14, boxShadow: 'inset 0 0 0 1px var(--mk-solid-hairline, rgba(17,19,24,0.12))' }}>
        {snapshot.targetItems.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={item.disabled}
            onClick={() => send({ type: 'MOVE_TO_SOURCE', ids: [item.id] })}
            style={{ border: 0, background: 'var(--mk-solid-well, #F3F4F8)', padding: '6px 10px', borderRadius: 8, textAlign: 'start', cursor: 'pointer' }}
          >
            ← {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}

const DEFAULT_PRESETS: Array<{ key: DateRangePresetKey; label: string }> = [
  { key: 'today', label: '今天' },
  { key: 'last7d', label: '近 7 天' },
  { key: 'last30d', label: '近 30 天' },
  { key: 'thisMonth', label: '本月' },
];

export function DateRangePresets({
  anchorIso,
  presets = DEFAULT_PRESETS,
  onSelect,
  className,
}: {
  anchorIso: string;
  presets?: Array<{ key: DateRangePresetKey; label: ReactNode }>;
  onSelect: (range: IsoDateRange, key: DateRangePresetKey) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label="Date range presets" data-scope="date-range-presets" data-part="root" className={className} style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
      {presets.map((preset) => (
        <button
          key={preset.key}
          type="button"
          data-scope="button"
          data-part="root"
          data-variant="surface"
          data-size="sm"
          onClick={() => onSelect(resolveDateRangePreset(preset.key, anchorIso), preset.key)}
        >
          {preset.label}
        </button>
      ))}
    </div>
  );
}

export function MentionInput({
  options,
  value,
  defaultValue = '',
  placeholder = '输入 @ 提及对象…',
  onValueChange,
  className,
}: {
  options: Array<{ id: string; label: string }>;
  value?: string;
  defaultValue?: string;
  placeholder?: string;
  onValueChange?: (next: string) => void;
  className?: string;
}) {
  const [internal, setInternal] = useState(defaultValue);
  const [cursor, setCursor] = useState(defaultValue.length);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const current = value !== undefined ? value : internal;
  const active = detectActiveMention(current, cursor);
  const filtered = active
    ? options.filter((o) => o.label.toLowerCase().includes(active.query.toLowerCase()))
    : [];

  const update = (next: string, nextCursor?: number) => {
    if (value === undefined) setInternal(next);
    if (nextCursor !== undefined) setCursor(nextCursor);
    onValueChange?.(next);
  };

  return (
    <div data-scope="mentions" data-part="root" className={className} style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', gap: 6 }}>
      <input
        ref={inputRef}
        type="text"
        value={current}
        placeholder={placeholder}
        data-scope="input"
        data-part="control"
        onChange={(e) => update(e.target.value, e.target.selectionStart ?? e.target.value.length)}
        onKeyUp={(e) => setCursor((e.target as HTMLInputElement).selectionStart ?? current.length)}
      />
      {active && filtered.length > 0 ? (
        <div role="listbox" data-scope="menu" data-part="content">
          {filtered.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="option"
              data-scope="menu"
              data-part="item"
              onClick={() => {
                const { nextText, nextCursor } = applyMentionReplacement(current, active, opt.label);
                update(nextText, nextCursor);
                inputRef.current?.focus();
              }}
            >
              {active.trigger}
              {opt.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
