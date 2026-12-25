<template>
  <view :class="rootClass">
    <text v-if="position === 'before' && symbol" :class="`mk-${designId}-price__symbol`">
      {{ symbol }}
    </text>
    <text :class="`mk-${designId}-price__integer`">{{ parts.integer }}</text>
    <text v-if="parts.decimal !== null" :class="`mk-${designId}-price__decimal`">
      .{{ parts.decimal }}
    </text>
    <text v-if="position === 'after' && symbol" :class="`mk-${designId}-price__symbol`">
      {{ symbol }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkPriceProps {
  designId?: string;
  /** Numeric or numeric-string price amount (inspired by NutUI 4 `nut-price`). */
  value: number | string;
  /** Currency symbol, defaults to `¥`. */
  symbol?: string;
  /** Symbol placement relative to the amount. */
  position?: 'before' | 'after';
  /** Decimal digit count. Defaults to `2`. */
  precision?: number;
  /** Insert thousands separators into the integer segment. */
  thousands?: boolean;
  /** Display as strikethrough original/compare-at price. */
  strike?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const props = withDefaults(defineProps<MkPriceProps>(), {
  designId: 'solid',
  symbol: '¥',
  position: 'before',
  precision: 2,
  thousands: true,
  strike: false,
  size: 'md',
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-price__root`,
    `mk-size-${props.size}`,
    props.strike ? 'mk-price-strike' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

const parts = computed(() => {
  const numeric = typeof props.value === 'string' ? Number(props.value) : props.value;
  const safeValue = Number.isFinite(numeric) ? numeric : 0;
  const safePrecision = Math.max(0, Math.min(6, Math.trunc(props.precision)));
  const negative = safeValue < 0;
  const fixed = Math.abs(safeValue).toFixed(safePrecision);
  const [rawInt = '0', rawDec] = fixed.split('.');
  const formattedInt = props.thousands
    ? rawInt.replace(/\B(?=(\d{3})+(?!\d))/g, ',')
    : rawInt;

  return {
    integer: negative ? `-${formattedInt}` : formattedInt,
    decimal: safePrecision > 0 ? (rawDec ?? '').padEnd(safePrecision, '0') : null,
  };
});
</script>
