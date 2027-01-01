'use client';

import * as React from 'react';
import { createReorderMachine } from '@monok-ui/core';
import { attachReorderDrag, connectReorderList, toReactProps } from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';
import { useMachine } from './use-machine.js';

export interface ReorderListItem {
  /** Identifies the row. */
  id: string;
  /** Main text of the row. */
  label: string;
  /** Smaller text under the label. */
  description?: string;
  /** Icon at the start. */
  icon?: React.ReactNode;
  /** Shows the row, but it cannot be moved. */
  disabled?: boolean;
}

export interface ReorderListProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Ordered items displayed as draggable rows. */
  items: readonly ReorderListItem[];
  /** Called with the new list of ids after a drag or keyboard drop. */
  onReorder?: (ids: string[]) => void;
  /** Disables dragging and keyboard reordering. */
  disabled?: boolean;
  /** Optional custom row renderer. */
  renderItem?: (item: ReorderListItem, index: number) => React.ReactNode;
}

const GripIcon = () => (
  <svg width="21" height="14" viewBox="0 0 21 14" fill="currentColor" aria-hidden="true" focusable="false">
    <rect x="0" y="1" width="21" height="1.5" rx="0.75" />
    <rect x="0" y="6.25" width="21" height="1.5" rx="0.75" />
    <rect x="0" y="11.5" width="21" height="1.5" rx="0.75" />
  </svg>
);

const MoveIcon = ({ path }: { path: string }) => (
  <svg width="14" height="8" viewBox="0 0 14 8" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path d={path} />
  </svg>
);

export const ReorderList = React.forwardRef<HTMLDivElement, ReorderListProps>(function ReorderList(
  {
    items,
    onReorder,
    disabled = false,
    renderItem,
    'aria-label': ariaLabel,
    className,
    style,
    ...rest
  },
  ref
) {
  const { messages, t } = useMonokI18n();
  const instructionsId = React.useId();
  const listRef = React.useRef<HTMLUListElement | null>(null);
  const latestDisabled = React.useRef(disabled);
  latestDisabled.current = disabled;

  const itemMap = React.useMemo(
    () => new Map(items.map((item) => [item.id, item])),
    [items]
  );

  const [snapshot, send] = useMachine(createReorderMachine, {
    items: items.map(({ id, label, disabled: itemDisabled }) => ({
      id,
      label,
      disabled: itemDisabled,
    })),
    disabled,
    messages,
    onReorder: (ids) => onReorder?.(ids),
  });

  const latestSend = React.useRef(send);
  latestSend.current = send;

  React.useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const controller = attachReorderDrag(el, {
      isDisabled: () => latestDisabled.current,
      onMove: (id, toIndex) => {
        latestSend.current({ type: 'PICK_UP', id });
        latestSend.current({ type: 'MOVE_TO', index: toIndex });
        latestSend.current({ type: 'DROP' });
      },
    });
    return () => controller.destroy();
  }, []);

  const parts = connectReorderList(snapshot, send, {
    label: ariaLabel ?? messages.actions,
    instructionsId,
    gripLabel: (itemLabel) => t('reorderGrip', { label: itemLabel }),
    moveUpLabel: (itemLabel) => `${messages.moveUp}: ${itemLabel}`,
    moveDownLabel: (itemLabel) => `${messages.moveDown}: ${itemLabel}`,
  });

  return (
    <div
      {...mergePartProps(toReactProps(parts.root), rest)}
      className={className}
      style={style}
      ref={ref}
    >
      <p {...toReactProps(parts.instructions)}>{messages.reorderInstructions}</p>
      <ul {...toReactProps(parts.list)} ref={listRef}>
        {snapshot.items.map((row, index) => {
          const item = itemMap.get(row.id);
          if (!item) return null;
          return (
            <li key={row.id} {...toReactProps(parts.getItem(row))}>
              <div {...toReactProps(parts.getContent())}>
                {renderItem ? (
                  renderItem(item, index)
                ) : (
                  <>
                    {isShown(item.icon) ? <span {...toReactProps(parts.getIcon())}>{item.icon}</span> : null}
                    <span {...toReactProps(parts.getText())}>
                      <span {...toReactProps(parts.getLabel())}>{item.label}</span>
                      {isShown(item.description) ? (
                        <span {...toReactProps(parts.getDescription())}>{item.description}</span>
                      ) : null}
                    </span>
                  </>
                )}
              </div>
              <button {...toReactProps(parts.getMove(row, -1))}>
                <MoveIcon path="M1 7l6-6 6 6" />
              </button>
              <button {...toReactProps(parts.getMove(row, 1))}>
                <MoveIcon path="M1 1l6 6 6-6" />
              </button>
              <button {...toReactProps(parts.getGrip(row))}>
                <GripIcon />
              </button>
            </li>
          );
        })}
      </ul>
      <div {...toReactProps(parts.announcer)}>{snapshot.announcement}</div>
    </div>
  );
});
