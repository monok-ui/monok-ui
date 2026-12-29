'use client';

import React, { useState, type ReactNode } from 'react';
export * from './textarea.js';
export * from './toggle-group.js';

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
