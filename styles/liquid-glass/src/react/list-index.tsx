'use client';

import * as React from 'react';
import { bindListIndex, buildListIndexEntries, connectListIndex, type ListIndexItem } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { mergePartProps, useMergedRef } from '@monok-ui/adapters/react';

export type { ListIndexItem };

export interface ListIndexProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onSelect' | 'children'> {
  /** Ordered section entries to scrub through. */
  items: readonly ListIndexItem[];
  /** Called immediately with the id of the entry under the pointer or keyboard. */
  onSelect: (id: string) => void;
  /** Currently active entry id. */
  activeId?: string;
}

export const ListIndex = React.forwardRef<HTMLDivElement, ListIndexProps>(function ListIndex(
  { items, onSelect, activeId, 'aria-label': ariaLabel, ...rest },
  ref
) {
  const __mkTheme = useTheme();
  const { messages } = __mkTheme;
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const mergedRef = useMergedRef(ref, rootRef);
  const [ownId, setOwnId] = React.useState<string | undefined>(items[0]?.id);
  const [height, setHeight] = React.useState(0);

  const effectiveId = activeId ?? ownId;
  const parts = connectListIndex({
    items,
    activeId: effectiveId,
    label: ariaLabel ?? messages.indexLabel,
  });

  const latest = React.useRef({ items, activeIndex: parts.activeIndex, onSelect, controlled: activeId !== undefined });
  latest.current = { items, activeIndex: parts.activeIndex, onSelect, controlled: activeId !== undefined };

  React.useEffect(() => {
    const element = rootRef.current;
    if (!element) return;
    return bindListIndex({
      element,
      getItems: () => latest.current.items,
      getActiveIndex: () => latest.current.activeIndex,
      onSelect: (id) => {
        if (!latest.current.controlled) setOwnId(id);
        latest.current.onSelect(id);
      },
      onHeightChange: setHeight,
    });
  }, []);

  const entries = buildListIndexEntries(items, height);
  const activeItem = items[parts.activeIndex];

  return (
    <div {...mergePartProps(toPartProps(parts.root, __mkTheme), rest)} ref={mergedRef}>
      {entries.map((entry) =>
        entry.kind === 'dot' ? (
          <span key={entry.key} {...toPartProps(parts.dot)} />
        ) : (
          <span
            key={entry.item.id}
            {...toPartProps(parts.letter)}
            data-active={entry.index === parts.activeIndex ? '' : undefined}
          >
            {entry.item.label}
          </span>
        )
      )}
      <span {...toPartProps(parts.bubble)}>{activeItem?.label ?? ''}</span>
    </div>
  );
});
