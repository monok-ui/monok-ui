<template>
  <!-- #ifdef MP-WEIXIN -->
  <root-portal v-if="isOpen">
    <view :class="theme.classes">
      <view
        :id="rootId"
        :class="rootClass"
        :style="dragStyle"
        role="status"
        aria-live="polite"
        @touchstart="onTouchStart"
        @touchmove="onTouchMove"
        @touchend="onTouchEnd"
        @touchcancel="onTouchCancel"
        @tap="onTap"
      >
        <view :class="part('notification', 'body')">
          <view v-if="$slots.icon" :class="part('notification', 'icon')" aria-hidden="true">
            <slot name="icon" />
          </view>
          <view :class="part('notification', 'content')">
            <view v-if="title || time || $slots.title || $slots.time" :class="part('notification', 'header')">
              <view v-if="title || $slots.title" :class="part('notification', 'title')">
                <slot name="title">{{ title }}</slot>
              </view>
              <view v-if="time || $slots.time" :class="part('notification', 'time')">
                <slot name="time">{{ time }}</slot>
              </view>
            </view>
            <view v-if="description || $slots.description" :class="part('notification', 'description')">
              <slot name="description">{{ description }}</slot>
            </view>
          </view>
          <view
            :class="part('notification', 'dismiss')"
            role="button"
            :aria-label="theme.messages.close"
            @tap.stop="dismiss"
          >
            <view :class="part('notification', 'dismiss-mark')" aria-hidden="true" />
          </view>
        </view>
      </view>
    </view>
  </root-portal>
  <!-- #endif -->
  <!-- #ifndef MP-WEIXIN -->
  <view
    v-if="isOpen"
    :id="rootId"
    :class="rootClass"
    :style="dragStyle"
    role="status"
    aria-live="polite"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchCancel"
    @tap="onTap"
  >
    <view :class="part('notification', 'body')">
      <view v-if="$slots.icon" :class="part('notification', 'icon')" aria-hidden="true">
        <slot name="icon" />
      </view>
      <view :class="part('notification', 'content')">
        <view v-if="title || time || $slots.title || $slots.time" :class="part('notification', 'header')">
          <view v-if="title || $slots.title" :class="part('notification', 'title')">
            <slot name="title">{{ title }}</slot>
          </view>
          <view v-if="time || $slots.time" :class="part('notification', 'time')">
            <slot name="time">{{ time }}</slot>
          </view>
        </view>
        <view v-if="description || $slots.description" :class="part('notification', 'description')">
          <slot name="description">{{ description }}</slot>
        </view>
      </view>
      <view
        :class="part('notification', 'dismiss')"
        role="button"
        :aria-label="theme.messages.close"
        @tap.stop="dismiss"
      >
        <view :class="part('notification', 'dismiss-mark')" aria-hidden="true" />
      </view>
    </view>
  </view>
  <!-- #endif -->
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, onScopeDispose, ref, watch } from 'vue';
import {
  NOTIFICATION_FLICK_MS,
  NOTIFICATION_FLICK_PX,
  applyNotificationResistance,
} from '@monok-ui/core/touch';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();
const instance = getCurrentInstance();
const rootId = `mk-notif-${instance?.uid ?? 0}`;

export interface MkNotificationProps {
  /** Controlled open state. Use with `v-model:open`. */
  open?: boolean;
  /** Opens the notification on first render when uncontrolled. */
  defaultOpen?: boolean;
  /** Short headline text in the banner. */
  title?: string;
  /** Supporting message under the title. */
  description?: string;
  /** Small timestamp label at the end of the title row. */
  time?: string;
  /** Callback run when the banner is tapped. */
  onPress?: () => void;
  /** Auto-dismiss delay in milliseconds; `0` keeps the banner visible. */
  durationMs?: number;
}

/**
 * @slot icon - Icon at the start of the banner.
 * @slot title - Headline in place of `title`.
 * @slot time - Text in place of `time`, at the end of the title row.
 * @slot description - Message in place of `description`.
 */
const props = withDefaults(defineProps<MkNotificationProps>(), {
  open: undefined,
  defaultOpen: false,
  title: undefined,
  description: undefined,
  time: undefined,
  onPress: undefined,
  durationMs: 4000,
});

const emit = defineEmits<{
  /** The notification closed, after `durationMs`, on a swipe up or with its close button. */
  (e: 'update:open', open: boolean): void;
}>();

const ownOpen = ref(props.defaultOpen);
const isOpen = computed(() => (props.open !== undefined ? props.open : ownOpen.value));

const dragging = ref(false);
const dragY = ref(0);
let startX = 0;
let startY = 0;
let startTime = 0;
let height = 64;
let axis: 'pending' | 'vertical' | 'horizontal' = 'pending';
let suppressTap = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let timerSeq = 0;

const rootClass = computed(() =>
  part('notification', 'root', {
    state: isOpen.value ? 'open' : 'closed',
    pressable: Boolean(props.onPress),
    dragging: dragging.value,
  })
);
const dragStyle = computed(() =>
  dragging.value ? `transform: translate3d(0, ${dragY.value.toFixed(1)}px, 0); transition: none;` : ''
);

function clearTimer() {
  if (timer !== undefined) {
    clearTimeout(timer);
    timer = undefined;
  }
}

function dismiss() {
  clearTimer();
  dragY.value = 0;
  dragging.value = false;
  if (props.open === undefined) ownOpen.value = false;
  emit('update:open', false);
}

function scheduleTimer() {
  clearTimer();
  if (!isOpen.value || props.durationMs <= 0 || dragging.value) return;
  const seq = ++timerSeq;
  timer = setTimeout(() => {
    timer = undefined;
    if (seq === timerSeq && isOpen.value && !dragging.value) dismiss();
  }, props.durationMs);
}

watch(
  [isOpen, () => props.durationMs],
  ([open]) => {
    if (open) scheduleTimer();
    else clearTimer();
  },
  { immediate: true }
);
onScopeDispose(() => {
  timerSeq += 1;
  clearTimer();
});

function getTouch(event: TouchEvent): { clientX: number; clientY: number } | null {
  return event.touches[0] ?? event.changedTouches[0] ?? null;
}

function onTouchStart(event: TouchEvent) {
  const touch = getTouch(event);
  if (!touch) return;
  startX = touch.clientX;
  startY = touch.clientY;
  startTime = Date.now();
  axis = 'pending';
  suppressTap = false;
  uni
    .createSelectorQuery()
    .in(instance?.proxy)
    .select(`#${rootId}`)
    .boundingClientRect((res) => {
      const box = res as { height?: number } | null;
      if (box?.height && box.height > 0) height = box.height;
    })
    .exec();
}

function onTouchMove(event: TouchEvent) {
  const touch = getTouch(event);
  if (!touch || axis === 'horizontal') return;
  const dx = touch.clientX - startX;
  const dy = touch.clientY - startY;
  if (axis === 'pending') {
    if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      axis = 'horizontal';
      return;
    }
    axis = 'vertical';
    dragging.value = true;
    suppressTap = true;
    clearTimer();
  }
  dragY.value = applyNotificationResistance(dy);
}

function onTouchEnd(event: TouchEvent) {
  if (!dragging.value) {
    axis = 'pending';
    return;
  }
  const touch = getTouch(event);
  const dy = touch ? touch.clientY - startY : dragY.value;
  const elapsed = Date.now() - startTime;
  dragging.value = false;
  dragY.value = 0;
  axis = 'pending';
  if ((dy < -NOTIFICATION_FLICK_PX && elapsed < NOTIFICATION_FLICK_MS) || -dy >= height / 2) {
    dismiss();
  } else {
    scheduleTimer();
  }
}

function onTouchCancel() {
  dragging.value = false;
  dragY.value = 0;
  axis = 'pending';
  scheduleTimer();
}

function onTap() {
  if (suppressTap) {
    suppressTap = false;
    return;
  }
  props.onPress?.();
}
</script>
