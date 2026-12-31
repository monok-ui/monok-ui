<template>
  <view :class="rootClass" role="navigation" :aria-label="ariaLabel">
    <view
      :id="barId"
      :class="barClass"
      @touchstart="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="onTouchCancel"
    >
      <view
        v-if="pillStyle"
        :class="pillClass"
        :style="pillStyle"
        aria-hidden="true"
      />
      <view
        v-for="(item, index) in items"
        :key="item.value"
        :class="tabClass(item, index)"
        role="tab"
        :aria-selected="item.value === currentValue"
        :aria-disabled="Boolean(item.disabled)"
        @tap="onTap(item)"
      >
        <view v-if="$slots.icon" :class="part('tab-bar', 'icon')" aria-hidden="true">
          <slot name="icon" :item="item" />
        </view>
        <text :class="part('tab-bar', 'label')">{{ item.label }}</text>
        <text v-if="item.badge !== undefined" :class="part('tab-bar', 'badge')">{{ item.badge }}</text>
      </view>
    </view>
    <view v-if="$slots.action" :class="part('tab-bar', 'action')">
      <slot name="action" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onMounted, ref, watch } from 'vue';
import { usePart } from './internal/shared';

const part = usePart();
const instance = getCurrentInstance();
const barId = `mk-tabbar-${instance?.uid ?? 0}`;

export interface MkTabBarItem {
  /** Unique tab identifier. */
  value: string;
  /** Text under the icon. The `icon` slot gives the icon. */
  label: string;
  /** Route path of the page. */
  href?: string;
  /** Small text on the icon, such as a count. */
  badge?: string | number;
  /** Disables selecting this tab. */
  disabled?: boolean;
}

export interface MkTabBarProps {
  /** Tabs in order. Three to five fit well. */
  items: readonly MkTabBarItem[];
  /** Chosen tab. Use with `v-model`. */
  modelValue?: string;
  /** Initially chosen tab without `v-model`. */
  defaultValue?: string;
  /** Fixes the bar to the bottom of the screen. */
  fixed?: boolean;
  /** Lets `minimized` make the bar small. The bar does not follow the scrolling by itself. */
  minimizeOnScroll?: boolean;
  /** Makes the bar small while `minimizeOnScroll` is on. Set it from `onPageScroll` of the page. */
  minimized?: boolean;
  /** Accessible name for the navigation bar. */
  ariaLabel?: string;
}

/**
 * @slot icon - Icon of each tab. Use `item.value` to pick it.
 * @slot action - A button of its own beside the bar, such as search.
 */
const props = withDefaults(defineProps<MkTabBarProps>(), {
  modelValue: undefined,
  defaultValue: undefined,
  fixed: false,
  minimizeOnScroll: false,
  minimized: false,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** Another tab was chosen, by a tap or a drag. The bar does not open `href`, so do that here. */
  (e: 'update:modelValue', value: string): void;
  /** The chosen tab was tapped again, or a drag ended on it. Usually used to scroll up. */
  (e: 'reselect', value: string): void;
}>();

const ownValue = ref(props.defaultValue ?? props.items.find((item) => !item.disabled)?.value);
const currentValue = computed(() => props.modelValue ?? ownValue.value);

const barRect = ref<{ left: number; width: number }>({ left: 0, width: 0 });
const tabRects = ref<Array<{ left: number; width: number }>>([]);
const dragging = ref(false);
const dragX = ref(0);
const dragWidth = ref(0);
const underIndex = ref(-1);

let startX = 0;
let startY = 0;
let startPillX = 0;
let axis: 'pending' | 'horizontal' | 'vertical' = 'pending';

const activeIndex = computed(() =>
  Math.max(0, props.items.findIndex((item) => item.value === currentValue.value))
);

function measure(done?: () => void) {
  uni
    .createSelectorQuery()
    .in(instance?.proxy)
    .select(`#${barId}`)
    .boundingClientRect()
    .selectAll(`.${part('tab-bar', 'tab').split(' ')[0]}`)
    .boundingClientRect()
    .exec((res: Array<unknown>) => {
      const bar = res[0] as { left: number; width: number } | null;
      const tabs = res[1] as Array<{ left: number; width: number }> | null;
      if (bar && bar.width > 0) barRect.value = { left: bar.left, width: bar.width };
      if (tabs && tabs.length > 0 && bar) {
        tabRects.value = tabs.map((rect) => ({ left: rect.left - bar.left, width: rect.width }));
      }
      done?.();
    });
}

onMounted(() => void nextTick(() => measure()));
watch(
  () => [props.items.length, currentValue.value],
  () => void nextTick(() => measure())
);

const pillStyle = computed(() => {
  if (dragging.value) {
    return `transform: translate3d(${dragX.value.toFixed(1)}px, 0, 0); width: ${dragWidth.value.toFixed(1)}px; transition: none;`;
  }
  const rect = tabRects.value[activeIndex.value];
  if (!rect || rect.width <= 0) return '';
  return `transform: translate3d(${rect.left.toFixed(1)}px, 0, 0); width: ${rect.width.toFixed(1)}px;`;
});

const rootClass = computed(() =>
  part('tab-bar', 'root', { fixed: props.fixed, minimized: props.minimizeOnScroll && props.minimized })
);
const barClass = computed(() =>
  part('tab-bar', 'bar', { lifted: dragging.value, dragging: dragging.value })
);
const pillClass = computed(() =>
  part('tab-bar', 'pill', { dragging: dragging.value })
);
const tabClass = (item: MkTabBarItem, index: number) =>
  part('tab-bar', 'tab', {
    active: item.value === currentValue.value,
    under: dragging.value && index === underIndex.value,
    disabled: item.disabled,
  });

function selectValue(value: string) {
  const item = props.items.find((entry) => entry.value === value);
  if (!item || item.disabled) return;
  if (value === currentValue.value) emit('reselect', value);
  else {
    ownValue.value = value;
    emit('update:modelValue', value);
  }
}

/** When the last drag ended. The platform may still report a tap for the same finger. */
let draggedAt = 0;

function onTap(item: MkTabBarItem) {
  if (dragging.value || item.disabled || Date.now() - draggedAt < 100) return;
  selectValue(item.value);
}

function nearestEnabledAt(centerX: number): number {
  let best = -1;
  let bestDist = Infinity;
  tabRects.value.forEach((rect, index) => {
    if (props.items[index]?.disabled) return;
    const dist = Math.abs(rect.left + rect.width / 2 - centerX);
    if (dist < bestDist) {
      bestDist = dist;
      best = index;
    }
  });
  return best;
}

function getTouch(event: TouchEvent): { clientX: number; clientY: number } | null {
  return event.touches[0] ?? event.changedTouches[0] ?? null;
}

function onTouchStart(event: TouchEvent) {
  const touch = getTouch(event);
  if (!touch) return;
  startX = touch.clientX;
  startY = touch.clientY;
  axis = 'pending';
  const current = tabRects.value[activeIndex.value];
  startPillX = current?.left ?? 0;
  dragWidth.value = current?.width ?? 0;
  if (tabRects.value.length === 0) measure();
}

function onTouchMove(event: TouchEvent) {
  const touch = getTouch(event);
  if (!touch || axis === 'vertical' || tabRects.value.length === 0) return;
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
  }
  const maxLeft = Math.max(4, barRect.value.width - dragWidth.value - 4);
  const nextX = Math.min(maxLeft, Math.max(4, startPillX + dx));
  dragX.value = nextX;
  underIndex.value = nearestEnabledAt(nextX + dragWidth.value / 2);
}

function onTouchEnd() {
  if (!dragging.value) {
    axis = 'pending';
    return;
  }
  const target = props.items[underIndex.value];
  dragging.value = false;
  draggedAt = Date.now();
  underIndex.value = -1;
  axis = 'pending';
  if (target && !target.disabled) selectValue(target.value);
}

function onTouchCancel() {
  dragging.value = false;
  underIndex.value = -1;
  axis = 'pending';
}
</script>
