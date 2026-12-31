<template>
  <view
    :id="rootId"
    :class="part('list-index', 'root', { scrubbing })"
    role="slider"
    aria-orientation="vertical"
    :aria-label="ariaLabel || theme.messages.indexLabel"
    :aria-valuemin="0"
    :aria-valuemax="Math.max(0, items.length - 1)"
    :aria-valuenow="activeIndex"
    :aria-valuetext="activeItem?.label ?? ''"
    @touchstart="onTouchStart"
    @touchmove.stop.prevent="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchCancel"
  >
    <block v-for="entry in entries" :key="entry.kind === 'dot' ? entry.key : entry.item.id">
      <view v-if="entry.kind === 'dot'" :class="part('list-index', 'dot')" aria-hidden="true" />
      <view
        v-else
        :class="part('list-index', 'letter', { active: entry.index === activeIndex })"
      >
        {{ entry.item.label }}
      </view>
    </block>
    <view v-if="scrubbing && activeItem" :class="part('list-index', 'bubble')" :style="bubbleStyle" aria-hidden="true">
      {{ activeItem.label }}
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, onMounted, ref } from 'vue';
import {
  LIST_INDEX_ITEM_HEIGHT,
  buildListIndexEntries,
  type ListIndexItem,
} from '@monok-ui/core/touch';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();
const instance = getCurrentInstance();
const rootId = `mk-idx-${instance?.uid ?? 0}`;

export type MkListIndexItem = ListIndexItem;

export interface MkListIndexProps {
  /** Ordered section entries to scrub through. */
  items: readonly MkListIndexItem[];
  /** Currently active entry id. */
  activeId?: string;
  /** Accessible name for the index slider. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkListIndexProps>(), {
  activeId: undefined,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** The finger reached an entry. Fires at once for each one while it moves, so the list can follow. */
  (e: 'select', id: string): void
}>();

const ownId = ref<string | undefined>(props.items[0]?.id);
const height = ref(0);
const top = ref(0);
const scrubbing = ref(false);
const bubbleY = ref(LIST_INDEX_ITEM_HEIGHT / 2);
let lastIndex = -1;

const activeIndex = computed(() => {
  const id = props.activeId ?? ownId.value;
  const found = id === undefined ? -1 : props.items.findIndex((item) => item.id === id);
  return found >= 0 ? found : 0;
});
const activeItem = computed(() => props.items[activeIndex.value]);
const entries = computed(() => buildListIndexEntries(props.items, height.value));
const bubbleStyle = computed(() => `top: ${Math.round(bubbleY.value)}px;`);

function measure(done?: () => void) {
  uni
    .createSelectorQuery()
    .in(instance?.proxy)
    .select(`#${rootId}`)
    .boundingClientRect((res) => {
      const box = res as { top?: number; height?: number } | null;
      if (box) {
        top.value = box.top ?? 0;
        height.value = box.height ?? 0;
      }
      done?.();
    })
    .exec();
}

onMounted(() => measure());

function selectIndex(index: number) {
  const item = props.items[index];
  if (!item) return;
  if (props.activeId === undefined) ownId.value = item.id;
  lastIndex = index;
  emit('select', item.id);
}

function selectAt(clientY: number) {
  const count = props.items.length;
  if (count <= 0) return;
  const span = Math.max(1, height.value - LIST_INDEX_ITEM_HEIGHT);
  const start = top.value + LIST_INDEX_ITEM_HEIGHT / 2;
  const ratio = Math.min(1, Math.max(0, (clientY - start) / span));
  bubbleY.value = LIST_INDEX_ITEM_HEIGHT / 2 + ratio * Math.max(0, height.value - LIST_INDEX_ITEM_HEIGHT);
  const index = Math.round(ratio * (count - 1));
  if (index !== lastIndex) selectIndex(index);
}

function getTouch(event: TouchEvent): { clientY: number } | null {
  return event.touches[0] ?? event.changedTouches[0] ?? null;
}

function onTouchStart(event: TouchEvent) {
  const touch = getTouch(event);
  if (!touch) return;
  scrubbing.value = true;
  lastIndex = -1;
  measure(() => selectAt(touch.clientY));
}

function onTouchMove(event: TouchEvent) {
  if (!scrubbing.value) return;
  const touch = getTouch(event);
  if (touch) selectAt(touch.clientY);
}

function onTouchEnd() {
  scrubbing.value = false;
}

function onTouchCancel() {
  scrubbing.value = false;
}
</script>
