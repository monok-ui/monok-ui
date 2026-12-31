<template>
  <view
    :id="rootId"
    :class="part('page-control', 'root', { scrubbing })"
    role="slider"
    :aria-label="ariaLabel || theme.messages.paginationLabel"
    :aria-valuemin="safeCount > 0 ? 1 : 0"
    :aria-valuemax="safeCount"
    :aria-valuenow="safeCount > 0 ? activePage + 1 : 0"
    :aria-valuetext="valueText"
    @touchstart="onTouchStart"
    @touchmove="onTouchMove"
    @touchend="onTouchEnd"
    @touchcancel="onTouchCancel"
  >
    <view :class="part('page-control', 'track')" aria-hidden="true">
      <view
        v-for="dot in dots"
        :key="dot.index"
        :class="part('page-control', 'dot', { active: dot.active, edge: dot.edge })"
      />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, getCurrentInstance, ref } from 'vue';
import { formatMessage } from '@monok-ui/core/i18n';
import { computePageControlDots } from '@monok-ui/core/touch';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();
const instance = getCurrentInstance();
const rootId = `mk-pc-${instance?.uid ?? 0}`;

export interface MkPageControlProps {
  /** Total number of pages represented by the dots. */
  count: number;
  /** Controlled active page index (0-based). Use with `v-model:page`. */
  page?: number;
  /** Initial active page index when uncontrolled (0-based). */
  defaultPage?: number;
  /** Accessible name for the slider. Defaults to the built-in pagination label. */
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkPageControlProps>(), {
  page: undefined,
  defaultPage: 0,
  ariaLabel: undefined,
});

const emit = defineEmits<{
  /** Another page was chosen, counted from 0. A tap moves by one page, sliding over the dots by more. */
  (e: 'update:page', page: number): void
}>();

const ownPage = ref(props.defaultPage);
const scrubbing = ref(false);
const safeCount = computed(() => Math.max(0, Math.floor(Number.isFinite(props.count) ? props.count : 0)));
const activePage = computed(() => {
  const raw = props.page !== undefined ? props.page : ownPage.value;
  return safeCount.value === 0 ? 0 : Math.min(safeCount.value - 1, Math.max(0, Math.floor(raw)));
});
const dots = computed(() => computePageControlDots(safeCount.value, activePage.value));
const valueText = computed(() =>
  safeCount.value > 0
    ? formatMessage(theme.value.messages.pageIndicator, { page: activePage.value + 1, pageCount: safeCount.value })
    : ''
);

/** Place of the dots on the screen, once it is known. */
let rect: { left: number; width: number } | null = null;
let startX = 0;
let startY = 0;
let axis: 'pending' | 'horizontal' | 'vertical' = 'pending';
let lastIndex = -1;

function setPage(next: number) {
  if (safeCount.value <= 0) return;
  const clamped = Math.min(safeCount.value - 1, Math.max(0, next));
  if (clamped === activePage.value && lastIndex === clamped) return;
  lastIndex = clamped;
  if (props.page === undefined) ownPage.value = clamped;
  emit('update:page', clamped);
}

function indexAt(clientX: number): number {
  if (safeCount.value <= 1 || !rect) return activePage.value;
  const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  return Math.round(ratio * (safeCount.value - 1));
}

function getTouch(event: TouchEvent): { clientX: number; clientY: number } | null {
  return event.touches[0] ?? event.changedTouches[0] ?? null;
}

function measure(done?: () => void) {
  uni
    .createSelectorQuery()
    .in(instance?.proxy)
    .select(`#${rootId}`)
    .boundingClientRect((res) => {
      const box = res as { left: number; width: number } | null;
      if (box && box.width > 0) rect = box;
      done?.();
    })
    .exec();
}

function onTouchStart(event: TouchEvent) {
  const touch = getTouch(event);
  if (!touch || safeCount.value <= 1) return;
  startX = touch.clientX;
  startY = touch.clientY;
  axis = 'pending';
  lastIndex = activePage.value;
  measure();
}

function onTouchMove(event: TouchEvent) {
  const touch = getTouch(event);
  if (!touch || axis === 'vertical' || safeCount.value <= 1) return;
  const dx = touch.clientX - startX;
  const dy = touch.clientY - startY;
  if (axis === 'pending') {
    if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    if (Math.abs(dy) > Math.abs(dx)) {
      axis = 'vertical';
      return;
    }
    axis = 'horizontal';
    scrubbing.value = true;
  }
  setPage(indexAt(touch.clientX));
}

function onTouchEnd(event: TouchEvent) {
  const wasScrubbing = scrubbing.value;
  scrubbing.value = false;
  axis = 'pending';
  if (wasScrubbing || safeCount.value <= 1) return;
  const touch = getTouch(event);
  if (!touch) return;
  // A quick tap ends before the place of the dots is known, so it is asked for again.
  measure(() => {
    if (!rect) return;
    const ratio = (touch.clientX - rect.left) / rect.width;
    setPage(ratio < 0.5 ? activePage.value - 1 : activePage.value + 1);
  });
}

function onTouchCancel() {
  scrubbing.value = false;
  axis = 'pending';
}
</script>
