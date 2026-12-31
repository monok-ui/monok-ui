<template>
  <view v-if="$slots.trigger" style="display: inline-block" @tap="setOpen(true)">
    <slot name="trigger" />
  </view>
  <mk-popup
    :open="isOpen"
    placement="sheet"
    :label="title"
    :panel-style="panelStyle"
    @dismiss="onBackdrop"
  >
    <view
      v-if="canDrag"
      :class="part('sheet', 'grabber', { dragging })"
      role="button"
      :aria-label="theme.messages.sheetHeight"
      @touchstart="onDragStart"
      @touchmove.stop.prevent="onDragMove"
      @touchend="onDragEnd"
      @touchcancel="onDragCancel"
      @tap="cycleDetent"
    >
      <view :class="part('sheet', 'handle')" aria-hidden="true" />
    </view>
    <view v-if="title" :class="part('dialog', 'title')">{{ title }}</view>
    <view v-if="description" :class="part('dialog', 'description')">{{ description }}</view>
    <view :class="part('popup', 'body')">
      <slot />
    </view>
    <view v-if="$slots.footer" :class="part('dialog', 'footer')">
      <slot name="footer" />
    </view>
    <view
      v-if="closeButton"
      :class="part('popup', 'close')"
      role="button"
      :aria-label="theme.messages.close"
      @tap="close('close-trigger')"
    >
      ×
    </view>
  </mk-popup>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { normalizeSnapHeight, resolveSheetSnapRelease } from '@monok-ui/core/sheet-snap';
import { usePart, useTheme } from './internal/shared';
import MkPopup from './mk-popup.vue';

const part = usePart();
const theme = useTheme();

export interface MkSheetProps {
  /** Open state. Use with `v-model:open`. */
  open?: boolean;
  /** Opens the sheet on first render when uncontrolled. */
  defaultOpen?: boolean;
  /** Heading, also used as the accessible name. */
  title?: string;
  /** One or two sentences under the title. */
  description?: string;
  /** The sheet always opens from the bottom. Any other value only turns off dragging. */
  side?: 'bottom' | 'start' | 'end' | 'top';
  /** Shows the close button in the corner. */
  closeButton?: boolean;
  /** Closes when tapping the backdrop or dragging past the lowest detent. */
  closeOnBackdrop?: boolean;
  /** Lets a bottom sheet be dragged down to close or snap. Defaults to true with `detents`. */
  draggable?: boolean;
  /** Heights a bottom sheet can snap to, ascending (fractions `<= 1` or px). */
  detents?: readonly number[];
  /** Active index in `detents`. Use with `v-model:detent`. */
  detent?: number;
  /** Initial detent index when uncontrolled. */
  defaultDetent?: number;
}

/**
 * @slot trigger - Button that opens the sheet.
 * @slot default - Content of the sheet, under the title and description.
 * @slot footer - Action row at the bottom.
 */
const props = withDefaults(defineProps<MkSheetProps>(), {
  open: undefined,
  defaultOpen: false,
  title: undefined,
  description: undefined,
  side: 'bottom',
  closeButton: true,
  closeOnBackdrop: true,
  draggable: undefined,
  detents: () => [],
  detent: undefined,
  defaultDetent: 0,
});

const emit = defineEmits<{
  /** The sheet opened or closed. */
  (e: 'update:open', open: boolean): void;
  /** Fires with `update:open`. The reason for closing is `backdrop`, `close-trigger` or `drag`. */
  (e: 'open-change', open: boolean, reason?: string): void;
  /** The sheet settled at a height after a drag or a tap on its handle. Passes its position in `detents`. */
  (e: 'update:detent', index: number): void;
}>();

const ownOpen = ref(props.defaultOpen);
const ownDetent = ref(props.defaultDetent);
const dragging = ref(false);
const dragY = ref(0);

let startY = 0;
let startTime = 0;
let moved = false;

const isOpen = computed(() => (props.open !== undefined ? props.open : ownOpen.value));
const canDrag = computed(
  () => (props.draggable ?? props.detents.length > 0) && props.side === 'bottom'
);
const activeDetent = computed(() => {
  const max = Math.max(0, props.detents.length - 1);
  return Math.min(max, Math.max(0, props.detent ?? ownDetent.value));
});

function viewportHeight(): number {
  try {
    return uni.getSystemInfoSync().windowHeight || 720;
  } catch {
    return 720;
  }
}

const panelStyle = computed(() => {
  const styles: string[] = [];
  if (props.detents.length > 0) {
    const h = normalizeSnapHeight(props.detents[activeDetent.value]!, viewportHeight());
    styles.push(`height: ${Math.round(h)}px; max-height: 92vh;`);
  }
  if (dragging.value) {
    styles.push(`transform: translate3d(0, ${Math.max(0, dragY.value).toFixed(1)}px, 0); transition: none;`);
  }
  return styles.join(' ');
});

function setOpen(next: boolean, reason?: string) {
  if (props.open === undefined) ownOpen.value = next;
  emit('update:open', next);
  emit('open-change', next, reason);
}

function close(reason?: string) {
  setOpen(false, reason);
}

function onBackdrop() {
  if (props.closeOnBackdrop) close('backdrop');
}

function setDetent(next: number) {
  if (props.detent === undefined) ownDetent.value = next;
  emit('update:detent', next);
}

function cycleDetent() {
  if (moved || props.detents.length <= 1) return;
  setDetent((activeDetent.value + 1) % props.detents.length);
}

function getTouch(event: TouchEvent): { clientY: number } | null {
  return event.touches[0] ?? event.changedTouches[0] ?? null;
}

function onDragStart(event: TouchEvent) {
  const touch = getTouch(event);
  if (!touch) return;
  startY = touch.clientY;
  startTime = Date.now();
  dragY.value = 0;
  moved = false;
  dragging.value = true;
}

function onDragMove(event: TouchEvent) {
  if (!dragging.value) return;
  const touch = getTouch(event);
  if (!touch) return;
  const dy = touch.clientY - startY;
  if (Math.abs(dy) > 4) moved = true;
  dragY.value = dy;
}

function onDragEnd() {
  if (!dragging.value) return;
  const dy = dragY.value;
  const elapsed = Math.max(1, Date.now() - startTime);
  const velocity = dy / elapsed;
  dragging.value = false;
  dragY.value = 0;
  if (!moved) return;

  const result = resolveSheetSnapRelease({
    snapPoints: [...props.detents],
    activeIndex: activeDetent.value,
    currentOffset: dy,
    velocityPxPerMs: velocity,
    containerHeight: viewportHeight(),
    dismissible: props.closeOnBackdrop,
  });
  if (result.action === 'dismiss') close('drag');
  else if (props.detents.length > 0) setDetent(result.index);
}

function onDragCancel() {
  dragging.value = false;
  dragY.value = 0;
}
</script>
