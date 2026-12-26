<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="page-slice"
    :data-empty="safeTotal === 0 ? 'true' : 'false'"
    :data-page="slice.page"
    :data-total-pages="slice.totalPages"
  >
    <text :class="`mk-${designId}-page-slice__label`" data-part="label">{{ summaryText }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { computeMpPageSlice } from '@monok-ui/mp/chunk-pager';

export interface MkPageSliceProps {
  /** Zero-blur deterministic pagination slice readout SFC template for uni-app easycom. */
  designId?: string;
  total: number;
  page: number;
  pageSize?: number;
}

const props = withDefaults(defineProps<MkPageSliceProps>(), {
  designId: 'solid',
  pageSize: 10,
});

const safeTotal = computed(() =>
  Number.isFinite(props.total) && props.total > 0 ? Math.floor(props.total) : 0
);

const slice = computed(() =>
  computeMpPageSlice({
    total: safeTotal.value,
    page: props.page,
    pageSize: props.pageSize,
  })
);

const summaryText = computed(() => {
  if (safeTotal.value === 0) return '0 of 0';
  return `${slice.value.rangeStart}–${slice.value.rangeEnd} of ${safeTotal.value}`;
});

const rootClass = computed(() =>
  [`mk-${props.designId}-page-slice__root`, safeTotal.value === 0 ? 'mk-empty' : '']
    .filter(Boolean)
    .join(' ')
);
</script>
