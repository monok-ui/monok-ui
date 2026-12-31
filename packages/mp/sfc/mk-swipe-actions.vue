<template>
  <view :class="rootClass">
    <view
      v-if="leading.length > 0"
      :class="part('swipe-actions', 'actions', { side: 'leading', open: currentOpen === 'leading' })"
    >
      <view
        v-for="(action, index) in leading"
        :key="action.id"
        :class="actionClass(action, 'leading', index)"
        :style="actionStyle('leading', index)"
        role="button"
        :aria-label="action.label"
        @tap.stop="runAction(action, 'leading')"
      >
        <text :class="part('swipe-actions', 'label')">{{ action.label }}</text>
      </view>
    </view>
    <view
      v-if="trailing.length > 0"
      :class="part('swipe-actions', 'actions', { side: 'trailing', open: currentOpen === 'trailing' })"
    >
      <view
        v-for="(action, index) in trailing"
        :key="action.id"
        :class="actionClass(action, 'trailing', index)"
        :style="actionStyle('trailing', index)"
        role="button"
        :aria-label="action.label"
        @tap.stop="runAction(action, 'trailing')"
      >
        <text :class="part('swipe-actions', 'label')">{{ action.label }}</text>
      </view>
    </view>
    <view
      :id="rowId"
      :class="contentClass"
      :style="contentStyle"
      @touchstart="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="onTouchCancel"
      @tap="onContentTap"
      @longpress="onLongPress"
    >
      <slot />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, onMounted, ref } from 'vue';
import {
  SWIPE_ACTION_GAP,
  SWIPE_ACTION_PADDING,
  SWIPE_ACTION_SIZE,
  SWIPE_FULL_RATIO,
  SWIPE_VELOCITY_CLOSE,
  SWIPE_VELOCITY_OPEN,
  applySwipeResistance,
  swipeSideWidth,
} from '@monok-ui/core/touch';
import { usePart } from './internal/shared';

const part = usePart();
const instance = getCurrentInstance();
const rowId = `mk-swipe-${instance?.uid ?? 0}`;

export type MkSwipeActionsSide = 'leading' | 'trailing';
export type MkSwipeActionsOpen = MkSwipeActionsSide | null;

export interface MkSwipeAction {
  /** Action identifier. */
  id: string;
  /** Short action label. */
  label: string;
  /** Styles the action as destructive (e.g. Delete). */
  destructive?: boolean;
  /** Runs when the action is triggered. */
  onAction?: () => void;
}

export interface MkSwipeActionsProps {
  /** Actions revealed when swiping right. */
  leading?: readonly MkSwipeAction[];
  /** Actions revealed when swiping left. */
  trailing?: readonly MkSwipeAction[];
  /** Runs the outermost action when swiped past 65% of the row width. */
  fullSwipe?: boolean;
  /** Controlled open side (`'leading'`, `'trailing'`, or `null`). */
  open?: MkSwipeActionsOpen;
  /** Initial open side when uncontrolled. */
  defaultOpen?: MkSwipeActionsOpen;
}

/** @slot default - Content of the row. A long press on it shows the actions too, and a tap hides them. */
const props = withDefaults(defineProps<MkSwipeActionsProps>(), {
  leading: () => [],
  trailing: () => [],
  fullSwipe: true,
  open: undefined,
  defaultOpen: null,
});

const emit = defineEmits<{
  /** The row opened or closed. Passes the open side, or `null`. Also fires when a drag changes nothing. */
  (e: 'update:open', open: MkSwipeActionsOpen): void;
  /** Fires together with `update:open`, for use without `v-model:open`. */
  (e: 'open-change', open: MkSwipeActionsOpen): void;
  /** An action was tapped or run by a full swipe. Fires after its own `onAction`, then the row closes. */
  (e: 'action', id: string, side: MkSwipeActionsSide): void;
}>();

const ownOpen = ref<MkSwipeActionsOpen>(props.defaultOpen);
const currentOpen = computed<MkSwipeActionsOpen>(() =>
  props.open !== undefined ? props.open : ownOpen.value
);

const rowWidth = ref(320);
const dragging = ref(false);
const dragOffset = ref(0);
const armedSide = ref<MkSwipeActionsSide | null>(null);

let startX = 0;
let startY = 0;
let baseOffset = 0;
let axis: 'pending' | 'horizontal' | 'vertical' = 'pending';
let samples: Array<{ x: number; t: number }> = [];
let suppressTap = false;

const leadingW = computed(() => swipeSideWidth(props.leading.length));
const trailingW = computed(() => swipeSideWidth(props.trailing.length));

function measure() {
  uni
    .createSelectorQuery()
    .in(instance?.proxy)
    .select(`#${rowId}`)
    .boundingClientRect((rect) => {
      const box = rect as { width?: number } | null;
      if (box?.width && box.width > 0) rowWidth.value = box.width;
    })
    .exec();
}

onMounted(measure);

const restOffset = computed(() => {
  if (currentOpen.value === 'leading') return leadingW.value;
  if (currentOpen.value === 'trailing') return -trailingW.value;
  return 0;
});

const shownOffset = computed(() => (dragging.value ? dragOffset.value : restOffset.value));

const rootClass = computed(() =>
  part('swipe-actions', 'root', {
    open: currentOpen.value ?? undefined,
    dragging: dragging.value,
  })
);
const contentClass = computed(() =>
  part('swipe-actions', 'content', {
    open: currentOpen.value ?? undefined,
    dragging: dragging.value,
  })
);
const contentStyle = computed(() => {
  const x = shownOffset.value;
  const tx = dragging.value ? 'transition: none;' : '';
  return `transform: translate3d(${x.toFixed(1)}px, 0, 0); ${tx}`;
});

function actionClass(action: MkSwipeAction, side: MkSwipeActionsSide, index: number) {
  const list = side === 'leading' ? props.leading : props.trailing;
  const outer = side === 'leading' ? 0 : list.length - 1;
  return part('swipe-actions', 'action', {
    side,
    destructive: action.destructive,
    'full-swipe': armedSide.value === side && index === outer,
  });
}

function actionStyle(side: MkSwipeActionsSide, index: number): string {
  if (!dragging.value) return '';
  const list = side === 'leading' ? props.leading : props.trailing;
  const revealed = side === 'leading' ? Math.max(0, dragOffset.value) : Math.max(0, -dragOffset.value);
  const orderFromEdge = side === 'leading' ? list.length - 1 - index : index;
  const startPos = SWIPE_ACTION_PADDING + orderFromEdge * (SWIPE_ACTION_SIZE + SWIPE_ACTION_GAP);
  const progress = Math.min(1, Math.max(0, (revealed - startPos) / SWIPE_ACTION_SIZE));
  const outer = side === 'leading' ? 0 : list.length - 1;
  const scale = armedSide.value === side && index === outer ? 1.08 : progress;
  const opacity = Math.min(1, Math.max(0, progress * 1.4));
  return `transform: scale(${scale.toFixed(3)}); opacity: ${opacity.toFixed(3)}; transition: none;`;
}

function setOpen(next: MkSwipeActionsOpen) {
  if (props.open === undefined) ownOpen.value = next;
  emit('update:open', next);
  emit('open-change', next);
}

function runAction(action: MkSwipeAction, side: MkSwipeActionsSide) {
  action.onAction?.();
  emit('action', action.id, side);
  setOpen(null);
}

function getTouch(event: TouchEvent): { clientX: number; clientY: number } | null {
  return event.touches[0] ?? event.changedTouches[0] ?? null;
}

function onTouchStart(event: TouchEvent) {
  const touch = getTouch(event);
  if (!touch) return;
  measure();
  startX = touch.clientX;
  startY = touch.clientY;
  baseOffset = restOffset.value;
  dragOffset.value = baseOffset;
  axis = 'pending';
  armedSide.value = null;
  suppressTap = false;
  samples = [{ x: baseOffset, t: Date.now() }];
}

function onTouchMove(event: TouchEvent) {
  const touch = getTouch(event);
  if (!touch || axis === 'vertical') return;
  const dx = touch.clientX - startX;
  const dy = touch.clientY - startY;
  if (axis === 'pending') {
    if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    if (Math.abs(dy) > Math.abs(dx)) {
      axis = 'vertical';
      return;
    }
    axis = 'horizontal';
    dragging.value = true;
    suppressTap = true;
  }
  let raw = baseOffset + dx;
  if (leadingW.value === 0 && raw > 0) raw = 0;
  if (trailingW.value === 0 && raw < 0) raw = 0;
  const maxW = raw >= 0 ? leadingW.value : trailingW.value;
  dragOffset.value = maxW > 0 ? applySwipeResistance(raw, maxW) : 0;

  const fullThreshold = rowWidth.value * SWIPE_FULL_RATIO;
  if (props.fullSwipe && raw >= fullThreshold && props.leading.length > 0) armedSide.value = 'leading';
  else if (props.fullSwipe && raw <= -fullThreshold && props.trailing.length > 0) armedSide.value = 'trailing';
  else armedSide.value = null;

  samples.push({ x: raw, t: Date.now() });
  if (samples.length > 8) samples.shift();
}

function computeVelocity(): number {
  const cutoff = Date.now() - 120;
  const recent = samples.filter((s) => s.t >= cutoff);
  if (recent.length < 2) return 0;
  const first = recent[0]!;
  const last = recent[recent.length - 1]!;
  const dt = last.t - first.t;
  return dt > 0 ? ((last.x - first.x) / dt) * 1000 : 0;
}

function onTouchEnd() {
  if (!dragging.value) {
    axis = 'pending';
    return;
  }
  const armed = armedSide.value;
  const offset = dragOffset.value;
  const velocity = computeVelocity();
  dragging.value = false;
  armedSide.value = null;
  axis = 'pending';

  if (armed === 'leading' && props.leading.length > 0) {
    runAction(props.leading[0]!, 'leading');
    return;
  }
  if (armed === 'trailing' && props.trailing.length > 0) {
    runAction(props.trailing[props.trailing.length - 1]!, 'trailing');
    return;
  }

  let next: MkSwipeActionsOpen = null;
  if (offset > 0 && leadingW.value > 0) {
    if (velocity > SWIPE_VELOCITY_OPEN) next = 'leading';
    else if (velocity < -SWIPE_VELOCITY_CLOSE) next = null;
    else if (offset > leadingW.value / 2) next = 'leading';
  } else if (offset < 0 && trailingW.value > 0) {
    if (velocity < -SWIPE_VELOCITY_OPEN) next = 'trailing';
    else if (velocity > SWIPE_VELOCITY_CLOSE) next = null;
    else if (-offset > trailingW.value / 2) next = 'trailing';
  }
  setOpen(next);
}

function onTouchCancel() {
  dragging.value = false;
  armedSide.value = null;
  axis = 'pending';
}

function onContentTap() {
  if (suppressTap) {
    suppressTap = false;
    return;
  }
  if (currentOpen.value !== null) setOpen(null);
}

function onLongPress() {
  if (currentOpen.value !== null) setOpen(null);
  else if (props.trailing.length > 0) setOpen('trailing');
  else if (props.leading.length > 0) setOpen('leading');
}
</script>
