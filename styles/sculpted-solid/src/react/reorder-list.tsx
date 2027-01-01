'use client';

import * as React from 'react';
import { createReorderMachine } from '@monok-ui/core';
import { attachReorderDrag, connectReorderList } from '@monok-ui/dom';
import { toPartProps, partClass, useTheme } from './theme.js';
import { isShown, mergePartProps } from '@monok-ui/adapters/react';
import { useMachine } from '@monok-ui/adapters/react';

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

import { GripIcon, MoveDownIcon, MoveUpIcon } from './icons.js';
const MoveIcon = ({ path }: { path: string }) => (path.startsWith('M1 7') ? <MoveUpIcon /> : <MoveDownIcon />);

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
  const __mkTheme = useTheme();
  const { messages, t } = useTheme();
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
      {...mergePartProps(toPartProps(parts.root, __mkTheme), { ...rest, className })}
      
      style={style}
      ref={ref}
    >
      <p {...toPartProps(parts.instructions)}>{messages.reorderInstructions}</p>
      <ul {...toPartProps(parts.list)} ref={listRef}>
        {snapshot.items.map((row, index) => {
          const item = itemMap.get(row.id);
          if (!item) return null;
          return (
            <li key={row.id} {...toPartProps(parts.getItem(row))}>
              <div {...toPartProps(parts.getContent())}>
                {renderItem ? (
                  renderItem(item, index)
                ) : (
                  <>
                    {isShown(item.icon) ? <span {...toPartProps(parts.getIcon())}>{item.icon}</span> : null}
                    <span {...toPartProps(parts.getText())}>
                      <span {...toPartProps(parts.getLabel())}>{item.label}</span>
                      {isShown(item.description) ? (
                        <span {...toPartProps(parts.getDescription())}>{item.description}</span>
                      ) : null}
                    </span>
                  </>
                )}
              </div>
              <button {...toPartProps(parts.getMove(row, -1))}>
                <MoveIcon path="M1 7l6-6 6 6" />
              </button>
              <button {...toPartProps(parts.getMove(row, 1))}>
                <MoveIcon path="M1 1l6 6 6-6" />
              </button>
              <button {...toPartProps(parts.getGrip(row))}>
                <GripIcon />
              </button>
            </li>
          );
        })}
      </ul>
      <div {...toPartProps(parts.announcer)}>{snapshot.announcement}</div>
    </div>
  );
});
