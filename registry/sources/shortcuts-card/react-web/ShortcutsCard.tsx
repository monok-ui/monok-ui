'use client';

import * as React from 'react';

export interface ShortcutBinding {
  id: string;
  label: string;
  keys: readonly string[];
  category?: string;
}

export interface ShortcutsCardProps {
  title?: string;
  shortcuts: readonly ShortcutBinding[];
  filterPlaceholder?: string;
  emptyLabel?: string;
  className?: string;
}

/**
 * Independent community Sculpted Solid keyboard-shortcuts cheat-sheet card.
 * Zero core coupling, zero backdrop-filter, logical CSS, forced-colors HCM.
 */
export function ShortcutsCard({
  title = 'Keyboard shortcuts',
  shortcuts,
  filterPlaceholder = 'Filter shortcuts…',
  emptyLabel = 'No matching shortcuts.',
  className,
}: ShortcutsCardProps) {
  const [query, setQuery] = React.useState('');
  const norm = query.trim().toLowerCase();
  const filtered = norm
    ? shortcuts.filter(
        (s) =>
          s.label.toLowerCase().includes(norm) ||
          (s.category?.toLowerCase().includes(norm) ?? false) ||
          s.keys.some((k) => k.toLowerCase().includes(norm))
      )
    : shortcuts;

  const grouped = new Map<string, ShortcutBinding[]>();
  for (const item of filtered) {
    const cat = item.category || 'General';
    const list = grouped.get(cat) ?? [];
    list.push(item);
    grouped.set(cat, list);
  }

  const cls = ['mk-community-shortcuts', className].filter(Boolean).join(' ');

  return (
    <section className={cls} aria-label={title}>
      <header className="mk-community-shortcuts__header">
        <h3 className="mk-community-shortcuts__title">{title}</h3>
        <input
          type="search"
          className="mk-community-shortcuts__filter"
          value={query}
          placeholder={filterPlaceholder}
          aria-label={filterPlaceholder}
          onChange={(e) => setQuery(e.target.value)}
        />
      </header>

      {grouped.size === 0 ? (
        <p className="mk-community-shortcuts__empty">{emptyLabel}</p>
      ) : (
        Array.from(grouped.entries()).map(([category, items]) => (
          <div key={category} className="mk-community-shortcuts__group">
            <h4 className="mk-community-shortcuts__category">{category}</h4>
            <ul className="mk-community-shortcuts__list">
              {items.map((item) => (
                <li key={item.id} className="mk-community-shortcuts__row">
                  <span className="mk-community-shortcuts__label">{item.label}</span>
                  <span className="mk-community-shortcuts__keys">
                    {item.keys.map((key, idx) => (
                      <kbd key={`${item.id}-${idx}`} className="mk-community-shortcuts__kbd">
                        {key}
                      </kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}
