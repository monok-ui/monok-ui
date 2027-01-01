<template>
  <view :class="rootClass" :style="placeStyle" role="navigation" :aria-label="ariaLabel">
    <view
      :id="barId"
      :class="barClass"
      @touchstart="onTouchStart"
      @touchmove="onTouchMove"
      @touchend="onTouchEnd"
      @touchcancel="onTouchCancel"
    >
      <view v-if="shape" :class="piece('ground')" aria-hidden="true">
        <view :class="piece('surface')" />
      </view>
      <view v-if="hasMark" :class="piece('mark', { none: at < 0 })" aria-hidden="true" />
      <view
        v-if="pillStyle"
        :class="pillClass"
        :style="pillStyle"
        aria-hidden="true"
      />
      <block v-for="(item, index) in items" :key="item.value">
        <view
          v-if="index === middleAt"
          :class="piece('middle')"
          hover-class="mk-pressed"
          :hover-start-time="0"
          :hover-stay-time="90"
          role="button"
          @tap="emit('action')"
        >
          <view :class="piece('disc')" aria-hidden="true"><slot name="action" /></view>
          <text :class="piece('middle-label')">{{ actionLabel }}</text>
        </view>
        <view
          :class="tabClass(item, index)"
          role="tab"
          :aria-selected="isActive(item)"
          :aria-disabled="Boolean(item.disabled)"
          @tap="onTap(item)"
        >
          <view v-if="$slots.icon" :class="piece('icon', { active: isActive(item) })" aria-hidden="true">
            <slot name="icon" :item="item" :active="isActive(item)" />
          </view>
          <text :class="piece('label', { active: isActive(item) })">{{ item.label }}</text>
          <text
            v-if="hasBadge(item)"
            :class="piece('badge', { active: isActive(item), dot: item.badge === true, iconless: !shape && !hasIcon })"
            :role="item.badgeLabel ? 'img' : undefined"
            :aria-label="item.badgeLabel"
          >{{ badgeText(item) }}</text>
        </view>
      </block>
    </view>
    <view v-if="hasAction && middleAt < 0" :class="piece('action')">
      <slot name="action" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, nextTick, onBeforeUpdate, onMounted, ref, useSlots, watch } from 'vue';
import { usePart } from './internal/shared';

const part = usePart();
const instance = getCurrentInstance();
const barId = `mk-tabbar-${instance?.uid ?? 0}`;

export type MkTabBarVariant = 'capsule' | 'line' | 'pill' | 'swap' | 'expand' | 'curve' | 'notch' | 'bump';

export interface MkTabBarItem {
  /** Unique tab identifier. */
  value: string;
  /** Text under the icon. The `icon` slot gives the icon. */
  label: string;
  /** Route path of the page. */
  href?: string;
  /** A count or a short text on the icon, or `true` for a dot. Numbers above 99 show as "99+". */
  badge?: string | number | boolean;
  /** What screen readers say for the badge, such as "3 unread messages". A dot is silent without it. */
  badgeLabel?: string;
  /** Disables selecting this tab. */
  disabled?: boolean;
}

export interface MkTabBarProps {
  /** Tabs in order. Three to five fit well. */
  items: readonly MkTabBarItem[];
  /**
   * Shape of the bar. All but `capsule` are as wide as the page unless they are `floating`, and need icons:
   * - `capsule`: a floating capsule with the chosen tab filled
   * - `line`: a line on the edge slides to the chosen tab
   * - `pill`: a pill slides behind the chosen icon
   * - `swap`: the chosen icon turns into its label
   * - `expand`: the chosen tab widens and shows its label
   * - `curve`: the edge dips under the chosen icon, which rises
   * - `notch`: a cutout in the middle holds a button with the `action` slot
   * - `bump`: the edge swells around a button with the `action` slot
   */
  variant?: MkTabBarVariant;
  /** Rounds the bar and keeps it away from the edges. A `capsule` always floats. */
  floating?: boolean;
  /** Name of the button in the middle, shown under it. `notch` and `bump` need it. */
  actionLabel?: string;
  /** Chosen tab. Use with `v-model`. With a value that no tab has, none is chosen. */
  modelValue?: string;
  /** Initially chosen tab without `v-model`. */
  defaultValue?: string;
  /** Fixes the bar to the bottom of the screen. */
  fixed?: boolean;
  /** Makes the bar small while it is `minimized`. A bar as wide as the page slides away instead. */
  minimizeOnScroll?: boolean;
  /** Whether the page scrolls down. Set it in `onPageScroll`, because a component cannot see the page scroll. */
  minimized?: boolean;
  /** Accessible name for the navigation bar. */
  ariaLabel?: string;
}

/**
 * @slot icon - Icon of each tab. Use `item.value` to pick it.
 * @slot action - A button of its own beside the bar, such as search.
 */
const props = withDefaults(defineProps<MkTabBarProps>(), {
  variant: 'capsule',
  floating: false,
  actionLabel: undefined,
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
  /** The button in the middle of `notch` and `bump` was pressed. */
  (e: 'action'): void;
}>();

const ownValue = ref(props.defaultValue ?? props.items.find((item) => !item.disabled)?.value);
const currentValue = computed(() => props.modelValue ?? ownValue.value);
const isActive = (item: MkTabBarItem) => item.value === currentValue.value;
const activeIndex = computed(() => props.items.findIndex(isActive));

// Slots are not reactive, so this is read again before each update.
const slots = useSlots();
const hasAction = ref(Boolean(slots.action));
const hasIcon = ref(Boolean(slots.icon));
onBeforeUpdate(() => {
  hasAction.value = Boolean(slots.action);
  hasIcon.value = Boolean(slots.icon);
});

const holds = computed(() => props.variant === 'notch' || props.variant === 'bump');
/** What is drawn, or `undefined` for the capsule. An edge with nothing to hold is a line. */
const shape = computed(() => {
  if (props.variant === 'capsule') return undefined;
  return holds.value && !hasAction.value ? 'line' : props.variant;
});
const hasMark = computed(() => shape.value === 'line' || shape.value === 'pill' || shape.value === 'curve');
/** The button in the middle comes before the tab with this index. */
const middleAt = computed(() => (holds.value && hasAction.value ? Math.floor(props.items.length / 2) : -1));
/** Whether the tabs run from right to left. Styles in a mini-program cannot ask for the direction. */
const mirrored = ref(false);
/** Where the mark and the shape are. */
const at = computed(() => (middleAt.value < 0 ? activeIndex.value : middleAt.value));
const placeStyle = computed(() => {
  if (!shape.value) return '';
  const count = props.items.length + (middleAt.value < 0 ? 0 : 1);
  const place = `--mk-tab-count: ${count}; --mk-tab-at: ${at.value < 0 ? -2 : at.value};`;
  return mirrored.value ? `${place} --mk-tab-dir: -1;` : place;
});

/** Every part names the shape, because mini-programs cannot match what is around a part. */
const piece = (name: string, state: Record<string, boolean | undefined> = {}) =>
  part('tab-bar', name, shape.value ? { variant: true, [`variant-${shape.value}`]: true, ...state } : state);

const hasBadge = ({ badge }: MkTabBarItem) => badge !== undefined && badge !== false;
function badgeText({ badge }: MkTabBarItem): string {
  if (badge === true) return '';
  return typeof badge === 'number' && badge > 99 ? '99+' : String(badge);
}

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

function measure() {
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
        mirrored.value = tabs[0]!.left > tabs[tabs.length - 1]!.left;
      }
    });
}

onMounted(() => void nextTick(() => measure()));
watch(
  () => [props.items.length, currentValue.value, shape.value],
  () => void nextTick(() => measure())
);

const pillStyle = computed(() => {
  if (shape.value) return '';
  if (dragging.value) {
    return `transform: translate3d(${dragX.value.toFixed(1)}px, 0, 0); width: ${dragWidth.value.toFixed(1)}px; transition: none;`;
  }
  const rect = tabRects.value[activeIndex.value];
  if (!rect || rect.width <= 0) return '';
  return `transform: translate3d(${rect.left.toFixed(1)}px, 0, 0); width: ${rect.width.toFixed(1)}px;`;
});

const detached = computed(() => Boolean(shape.value) && props.floating);
const rootClass = computed(() =>
  piece('root', { detached: detached.value, fixed: props.fixed, minimized: props.minimizeOnScroll && props.minimized })
);
const barClass = computed(() =>
  piece('bar', { detached: detached.value, lifted: dragging.value, dragging: dragging.value })
);
const pillClass = computed(() =>
  part('tab-bar', 'pill', { dragging: dragging.value })
);
const tabClass = (item: MkTabBarItem, index: number) =>
  piece('tab', {
    active: isActive(item),
    under: dragging.value && index === underIndex.value,
    disabled: item.disabled,
    iconless: !shape.value && !hasIcon.value,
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
  if (!touch || shape.value) return;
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
  // Without a chosen tab there is nothing to drag.
  if (!touch || shape.value || axis === 'vertical' || dragWidth.value === 0) return;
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
