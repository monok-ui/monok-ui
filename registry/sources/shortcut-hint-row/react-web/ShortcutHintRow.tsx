import * as React from 'react';
import './shortcut-hint-row.css';

export interface ShortcutHintRowProps {
  label: string;
  keys: readonly string[];
  className?: string;
}

export function ShortcutHintRow({
  label,
  keys,
  className,
}: ShortcutHintRowProps): React.ReactElement {
  return (
    <div className={className ? `mk-shortcut-row ${className}` : 'mk-shortcut-row'}>
      <span className="mk-shortcut-row__label">{label}</span>
      <span className="mk-shortcut-row__keys">
        {keys.map((key, idx) => (
          <kbd key={`${key}-${idx}`} className="mk-shortcut-row__kbd">
            {key}
          </kbd>
        ))}
      </span>
    </div>
  );
}
