<template>
  <view :class="part('reorder-list', 'root', { dragging: snapshot.activeId !== null || draggingId !== null, disabled })">
    <view :id="listId" :class="part('reorder-list', 'list')" role="list" :aria-label="ariaLabel || theme.messages.actions">
      <view
        v-for="(row, index) in snapshot.items"
        :key="row.id"
        :class="itemClass(row)"
        :style="itemStyle(row.id, index)"
        role="listitem"
      >
        <view :class="part('reorder-list', 'content')">
          <view :class="part('reorder-list', 'text')">
            <text :class="part('reorder-list', 'label')">{{ row.label }}</text>
            <text v-if="itemDescription(row.id)" :class="part('reorder-list', 'description')">
              {{ itemDescription(row.id) }}
            </text>
          </view>
        </view>
        <view :class="part('reorder-list', 'controls')">
          <view
            v-if="row.canMoveUp"
            :class="part('reorder-list', 'move')"
            role="button"
            :aria-label="theme.messages.moveUp"
            @tap.stop="moveByTap(row.id, -1)"
          >
            <view :class="part('reorder-list', 'arrow-up')" aria-hidden="true" />
          </view>
          <view
            v-if="row.canMoveDown"
            :class="part('reorder-list', 'move')"
            role="button"
            :aria-label="theme.messages.moveDown"
            @tap.stop="moveByTap(row.id, 1)"
          >
            <view :class="part('reorder-list', 'arrow-down')" aria-hidden="true" />
          </view>
          <view
            :class="part('reorder-list', 'grip', { active: draggingId === row.id, disabled: row.disabled })"
            role="button"
            :aria-label="formatMessage(theme.messages.reorderGrip, { label: row.label })"
            @touchstart.stop="onGripStart($event, row.id, index)"
            @touchmove.stop.prevent="onGripMove"
            @touchend.stop="onGripEnd"
            @touchcancel.stop="onGripCancel"
          >
            <view :class="part('reorder-list', 'grip-bars')" aria-hidden="true" />
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, ref } from 'vue';
import { formatMessage } from '@monok-ui/core/i18n';
import { createReorderMachine, type ReorderItemSnapshot } from '@monok-ui/core/reorder';
import { useMachine, usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();
const instance = getCurrentInstance();
const listId = `mk-reorder-${instance?.uid ?? 0}`;

export interface MkReorderListItem {
  /** Unique item identifier. */
  id: string;
  /** Row label. */
  label: string;
  /** Optional subtitle under the label. */
  description?: string;
  /** Disables moving this item. */
  disabled?: boolean;
}

export interface MkReorderListProps {
  /** Ordered items displayed as draggable rows. */
  items: readonly MkReorderListItem[];
  /** Disables dragging and button reordering. */
  disabled?: boolean;
  /** Accessible name for the list. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkReorderListProps>(), {
  disabled: false,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** A row was moved, by a drag or its arrow buttons. The list keeps the new order, so only save it. */
  (e: 'reorder', orderedIds: string[]): void
}>();

const { snapshot, send } = useMachine(createReorderMachine, () => ({
  items: props.items.map(({ id, label, disabled }) => ({ id, label, disabled })),
  disabled: props.disabled,
  messages: theme.value.messages,
  onReorder: (ids: string[]) => emit('reorder', ids),
}));

const itemMap = computed(() => new Map(props.items.map((item) => [item.id, item])));
const itemDescription = (id: string) => itemMap.value.get(id)?.description;

const draggingId = ref<string | null>(null);
const dragOriginIndex = ref(-1);
const dragTargetIndex = ref(-1);
const dragDeltaY = ref(0);
let startY = 0;
let rowHeight = 52;

const itemClass = (row: ReorderItemSnapshot) =>
  part('reorder-list', 'item', {
    active: row.isActive || draggingId.value === row.id,
    lifting: draggingId.value === row.id,
    dragging: draggingId.value === row.id,
    disabled: row.disabled,
  });

function itemStyle(id: string, index: number): string {
  if (draggingId.value === null) return '';
  if (id === draggingId.value) {
    return `transform: translate3d(0, ${dragDeltaY.value.toFixed(1)}px, 0) scale(1.02); transition: none; z-index: 2;`;
  }
  const from = dragOriginIndex.value;
  const to = dragTargetIndex.value;
  if (from < to && index > from && index <= to) {
    return `transform: translate3d(0, ${-rowHeight}px, 0);`;
  }
  if (from > to && index >= to && index < from) {
    return `transform: translate3d(0, ${rowHeight}px, 0);`;
  }
  return '';
}

function getTouch(event: TouchEvent): { clientY: number } | null {
  return event.touches[0] ?? event.changedTouches[0] ?? null;
}

function onGripStart(event: TouchEvent, id: string, index: number) {
  if (props.disabled) return;
  const item = itemMap.value.get(id);
  if (item?.disabled) return;
  const touch = getTouch(event);
  if (!touch) return;
  startY = touch.clientY;
  draggingId.value = id;
  dragOriginIndex.value = index;
  dragTargetIndex.value = index;
  dragDeltaY.value = 0;
  uni
    .createSelectorQuery()
    .in(instance?.proxy)
    .select(`#${listId}`)
    .boundingClientRect((res) => {
      const box = res as { height?: number } | null;
      const count = snapshot.value.items.length;
      if (box?.height && count > 0) rowHeight = box.height / count;
    })
    .exec();
}

function onGripMove(event: TouchEvent) {
  if (draggingId.value === null) return;
  const touch = getTouch(event);
  if (!touch) return;
  const count = snapshot.value.items.length;
  const dy = touch.clientY - startY;
  const minDy = -dragOriginIndex.value * rowHeight;
  const maxDy = (count - 1 - dragOriginIndex.value) * rowHeight;
  dragDeltaY.value = Math.max(minDy, Math.min(maxDy, dy));
  const target = Math.round(dragOriginIndex.value + dragDeltaY.value / rowHeight);
  dragTargetIndex.value = Math.max(0, Math.min(count - 1, target));
}

function onGripEnd() {
  const id = draggingId.value;
  const from = dragOriginIndex.value;
  const to = dragTargetIndex.value;
  draggingId.value = null;
  dragDeltaY.value = 0;
  dragOriginIndex.value = -1;
  dragTargetIndex.value = -1;
  if (id && from !== to && to >= 0) {
    send({ type: 'PICK_UP', id });
    send({ type: 'MOVE_TO', index: to });
    send({ type: 'DROP' });
  }
}

function onGripCancel() {
  draggingId.value = null;
  dragDeltaY.value = 0;
  dragOriginIndex.value = -1;
  dragTargetIndex.value = -1;
}

function moveByTap(id: string, delta: -1 | 1) {
  if (props.disabled) return;
  send({ type: 'MOVE_ITEM', id, delta });
}
</script>
