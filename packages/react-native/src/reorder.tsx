import React, { useMemo, useRef, type ReactNode } from 'react';
import { createReorderMachine, formatMessage } from '@monok-ui/core';
import type { NativeStyle } from './design.js';
import { GripIcon } from './internal/icons.js';
import { useLook } from './internal/look.js';
import { Draggable, getAnimatedView, usePan, usePosition, type Position } from './internal/motion.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export interface ReorderListItem {
  /** Unique identifier for the row. */
  id: string;
  /** Primary row label. */
  label: string;
  /** Optional secondary line under the label. */
  description?: string;
  /** Optional leading icon element. */
  icon?: ReactNode;
  /** Prevents dragging or moving this row. */
  disabled?: boolean;
}

export interface ReorderListProps {
  /** Ordered items displayed as draggable rows. */
  items: readonly ReorderListItem[];
  /** Called with the new list of ids after a drag or accessibility move. */
  onReorder?: (ids: string[]) => void;
  /** Disables dragging and reordering across all rows. */
  disabled?: boolean;
  /** Optional custom row renderer. */
  renderItem?: (item: ReorderListItem, index: number) => ReactNode;
  /** Accessible name for the list. */
  'aria-label'?: string;
  /** Optional style overrides for the root container. */
  style?: NativeStyle;
}

const DEFAULT_ROW_HEIGHT = 52;

interface ReorderRowProps {
  item: ReorderListItem;
  index: number;
  count: number;
  disabled: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  isFirst: boolean;
  isLast: boolean;
  renderItem?: (item: ReorderListItem, index: number) => ReactNode;
  registerOffset: (id: string, pos: Position) => void;
  onMeasure: (id: string, height: number) => void;
  onDragStart: (id: string, index: number) => void;
  onDragMove: (id: string, index: number, dy: number) => void;
  onDragEnd: (id: string, index: number) => void;
  onMoveDelta: (id: string, delta: -1 | 1) => void;
}

function ReorderRow({
  item,
  index,
  disabled,
  canMoveUp,
  canMoveDown,
  isFirst,
  isLast,
  renderItem,
  registerOffset,
  onMeasure,
  onDragStart,
  onDragMove,
  onDragEnd,
  onMoveDelta,
}: ReorderRowProps) {
  const { View, Text, Pressable } = getRnPrimitives();
  const { messages, haptics } = useMonokNative();
  const look = useLook();
  const AnimatedView = getAnimatedView();
  const offset = usePosition(0);
  const scale = usePosition(1);
  const liftingRef = useRef(false);
  const [lifting, setLifting] = React.useState(false);

  registerOffset(item.id, offset);

  const gripPan = usePan({
    axis: 'y',
    enabled: !disabled,
    position: offset,
    onStart: () => {
      liftingRef.current = true;
      setLifting(true);
      scale.settle(1.03);
      haptics?.impactLight?.();
      onDragStart(item.id, index);
    },
    onMove: ({ distance }) => {
      if (liftingRef.current) onDragMove(item.id, index, distance);
    },
    onEnd: () => {
      if (!liftingRef.current) return;
      liftingRef.current = false;
      setLifting(false);
      scale.settle(1);
      onDragEnd(item.id, index);
    },
  });

  const actions = useMemo(() => {
    const list: Array<{ name: string; label: string }> = [];
    if (canMoveUp) list.push({ name: 'moveUp', label: messages.moveUp });
    if (canMoveDown) list.push({ name: 'moveDown', label: messages.moveDown });
    return list;
  }, [canMoveUp, canMoveDown, messages.moveUp, messages.moveDown]);

  const gripLabel = formatMessage(messages.reorderGrip, { label: item.label });

  return (
    <AnimatedView
      data-scope="reorder-list"
      data-part="item"
      data-item-id={item.id}
      role="listitem"
      onLayout={(event: { nativeEvent?: { layout?: { height?: number } } }) => {
        const h = event.nativeEvent?.layout?.height;
        if (typeof h === 'number' && h > 0) onMeasure(item.id, h);
      }}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        minHeight: DEFAULT_ROW_HEIGHT,
        paddingVertical: 8,
        paddingStart: 16,
        paddingEnd: 6,
        backgroundColor: look.colors.content,
        borderTopWidth: isFirst ? 0 : 0.5,
        borderTopColor: look.colors.hairline,
        borderTopStartRadius: isFirst ? look.radii.card : 0,
        borderTopEndRadius: isFirst ? look.radii.card : 0,
        borderBottomStartRadius: isLast ? look.radii.card : 0,
        borderBottomEndRadius: isLast ? look.radii.card : 0,
        opacity: disabled ? 0.5 : 1,
        zIndex: lifting ? 10 : 0,
        transform: [{ translateY: gripPan.shown }, { scale: scale.value }],
      }}
    >
      <View data-part="content" style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minWidth: 0 }}>
        {renderItem ? (
          renderItem(item, index)
        ) : (
          <>
            {item.icon ? (
              <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center' }}>
                {item.icon}
              </View>
            ) : null}
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Text style={look.type.body}>{item.label}</Text>
              {item.description ? <Text style={look.type.footnote}>{item.description}</Text> : null}
            </View>
          </>
        )}
      </View>
      <Draggable
        pan={gripPan}
        view={View}
        data-part="grip"
        role="button"
        accessibilityRole="button"
        aria-label={gripLabel}
        accessibilityLabel={gripLabel}
        aria-disabled={disabled || undefined}
        accessibilityState={{ disabled }}
        accessibilityActions={actions}
        onAccessibilityAction={(event: { nativeEvent: { actionName: string } }) => {
          const action = event.nativeEvent.actionName;
          if (action === 'moveUp' && canMoveUp) onMoveDelta(item.id, -1);
          else if (action === 'moveDown' && canMoveDown) onMoveDelta(item.id, 1);
        }}
        style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          alignItems: 'center',
          justifyContent: 'center',
          marginStart: 'auto',
          flexShrink: 0,
          userSelect: 'none',
          touchAction: 'none',
          cursor: disabled ? 'not-allowed' : 'grab',
        }}
      >
        <GripIcon color={look.colors.secondary} size={20} />
      </Draggable>
    </AnimatedView>
  );
}

/** Drag-to-reorder list backed by `@monok-ui/core` reorder state machine and spring settling. */
export function ReorderList({
  items,
  onReorder,
  disabled = false,
  renderItem,
  'aria-label': ariaLabel,
  style,
}: ReorderListProps) {
  const { View, Text } = getRnPrimitives();
  const { messages, haptics } = useMonokNative();
  const look = useLook();

  const itemMap = useMemo(() => new Map(items.map((item) => [item.id, item])), [items]);
  const offsetsRef = useRef(new Map<string, Position>());
  const heightsRef = useRef(new Map<string, number>());
  const dragRef = useRef<{ id: string; origin: number; target: number; orderedIds: string[] } | null>(null);

  const [snapshot, send] = useRnMachine(createReorderMachine, {
    items: items.map(({ id, label, disabled: itemDisabled }) => ({
      id,
      label,
      disabled: itemDisabled,
    })),
    disabled,
    messages,
    onReorder: (ids) => onReorder?.(ids),
  });

  const getHeight = (id: string) => heightsRef.current.get(id) ?? DEFAULT_ROW_HEIGHT;

  const handleDragStart = (id: string, index: number) => {
    dragRef.current = { id, origin: index, target: index, orderedIds: [...snapshot.orderedIds] };
  };

  const handleDragMove = (_id: string, _index: number, dy: number) => {
    const drag = dragRef.current;
    if (!drag) return;
    const { orderedIds, origin } = drag;
    const draggedHeight = getHeight(drag.id);
    const direction = dy >= 0 ? 1 : -1;
    let accum = 0;
    let nextTarget = origin;
    if (direction > 0) {
      for (let i = origin + 1; i < orderedIds.length; i += 1) {
        const h = getHeight(orderedIds[i]!);
        if (dy > accum + h * 0.5) {
          accum += h;
          nextTarget = i;
        } else {
          break;
        }
      }
    } else {
      for (let i = origin - 1; i >= 0; i -= 1) {
        const h = getHeight(orderedIds[i]!);
        if (dy < -(accum + h * 0.5)) {
          accum += h;
          nextTarget = i;
        } else {
          break;
        }
      }
    }

    if (nextTarget !== drag.target) {
      drag.target = nextTarget;
      haptics?.selection?.();
      orderedIds.forEach((otherId, idx) => {
        if (otherId === drag.id) return;
        const pos = offsetsRef.current.get(otherId);
        if (!pos) return;
        let shift = 0;
        if (origin < nextTarget && idx > origin && idx <= nextTarget) shift = -draggedHeight;
        else if (origin > nextTarget && idx >= nextTarget && idx < origin) shift = draggedHeight;
        pos.settle(shift);
      });
    }
  };

  const handleDragEnd = (id: string, _index: number) => {
    const drag = dragRef.current;
    dragRef.current = null;
    for (const pos of offsetsRef.current.values()) {
      pos.settle(0);
    }
    if (!drag || drag.target === drag.origin) return;
    send({ type: 'PICK_UP', id });
    send({ type: 'MOVE_TO', index: drag.target });
    send({ type: 'DROP' });
  };

  const handleMoveDelta = (id: string, delta: -1 | 1) => {
    haptics?.selection?.();
    send({ type: 'MOVE_ITEM', id, delta });
  };

  return (
    <View
      data-scope="reorder-list"
      data-part="root"
      style={{ width: '100%', opacity: disabled ? 0.55 : 1, ...style }}
    >
      <View
        data-part="list"
        role="list"
        aria-label={ariaLabel ?? messages.actions}
        accessibilityLabel={ariaLabel ?? messages.actions}
        style={{
          borderRadius: look.radii.card,
          backgroundColor: look.colors.content,
        }}
      >
        {snapshot.items.map((row, index) => {
          const item = itemMap.get(row.id);
          if (!item) return null;
          return (
            <ReorderRow
              key={row.id}
              item={item}
              index={index}
              count={snapshot.items.length}
              disabled={row.disabled}
              canMoveUp={row.canMoveUp}
              canMoveDown={row.canMoveDown}
              isFirst={index === 0}
              isLast={index === snapshot.items.length - 1}
              renderItem={renderItem}
              registerOffset={(id, pos) => offsetsRef.current.set(id, pos)}
              onMeasure={(id, h) => heightsRef.current.set(id, h)}
              onDragStart={handleDragStart}
              onDragMove={handleDragMove}
              onDragEnd={handleDragEnd}
              onMoveDelta={handleMoveDelta}
            />
          );
        })}
      </View>
      <Text
        role="status"
        aria-live="polite"
        style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0 }}
      >
        {snapshot.announcement}
      </Text>
    </View>
  );
}
