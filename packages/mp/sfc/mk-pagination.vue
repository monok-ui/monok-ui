<template>
  <view
    :class="`mk-${designId}-pagination__root`"
    role="navigation"
    :aria-label="label || 'Pagination'"
  >
    <text v-if="showRange" :class="`mk-${designId}-pagination__range`">{{ rangeLabel }}</text>

    <view :class="`mk-${designId}-pagination__controls`">
      <button
        :class="prevClass"
        :disabled="!hasPrev"
        :aria-label="prevLabel"
        :hover-class="hasPrev ? 'mk-pressed' : 'none'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap="goTo(safePage - 1)"
      >
        {{ prevLabel }}
      </button>

      <text :class="`mk-${designId}-pagination__status`" aria-live="polite">
        {{ safePage }} / {{ pageCount }}
      </text>

      <button
        :class="nextClass"
        :disabled="!hasNext"
        :aria-label="nextLabel"
        :hover-class="hasNext ? 'mk-pressed' : 'none'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap="goTo(safePage + 1)"
      >
        {{ nextLabel }}
      </button>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkPaginationProps {
  /** Touch-friendly pagination SFC template for uni-app easycom. */
  designId?: string;
  total?: number;
  pageSize?: number;
  page?: number;
  label?: string;
  prevLabel?: string;
  nextLabel?: string;
  showRange?: boolean;
}

const props = withDefaults(defineProps<MkPaginationProps>(), {
  designId: 'solid',
  total: 0,
  pageSize: 10,
  page: 1,
  label: '',
  prevLabel: 'Prev',
  nextLabel: 'Next',
  showRange: true,
});

const emit = defineEmits<{
  (e: 'update:page', page: number): void;
  (e: 'change', payload: { page: number; pageCount: number; offset: number }): void;
}>();

const safeTotal = computed(() =>
  Number.isFinite(props.total) ? Math.max(0, Math.trunc(props.total)) : 0
);
const safePageSize = computed(() =>
  Number.isFinite(props.pageSize) ? Math.max(1, Math.trunc(props.pageSize)) : 10
);
const pageCount = computed(() =>
  safeTotal.value <= 0 ? 1 : Math.max(1, Math.ceil(safeTotal.value / safePageSize.value))
);
const safePage = computed(() => {
  const raw = Number.isFinite(props.page) ? Math.trunc(props.page) : 1;
  return Math.max(1, Math.min(pageCount.value, raw));
});
const offset = computed(() => (safePage.value - 1) * safePageSize.value);
const hasPrev = computed(() => safePage.value > 1);
const hasNext = computed(() => safePage.value < pageCount.value);

const rangeLabel = computed(() => {
  if (safeTotal.value <= 0) return '0 of 0';
  const start = offset.value + 1;
  const end = Math.min(offset.value + safePageSize.value, safeTotal.value);
  return `${start}-${end} of ${safeTotal.value}`;
});

const prevClass = computed(() =>
  [`mk-${props.designId}-pagination__btn`, !hasPrev.value ? 'mk-btn-disabled' : '']
    .filter(Boolean)
    .join(' ')
);
const nextClass = computed(() =>
  [`mk-${props.designId}-pagination__btn`, !hasNext.value ? 'mk-btn-disabled' : '']
    .filter(Boolean)
    .join(' ')
);

function goTo(target: number): boolean {
  const clamped = Math.max(1, Math.min(pageCount.value, Math.trunc(target)));
  if (clamped === safePage.value) return false;
  emit('update:page', clamped);
  emit('change', {
    page: clamped,
    pageCount: pageCount.value,
    offset: (clamped - 1) * safePageSize.value,
  });
  return true;
}

defineExpose({ goTo });
</script>
