<template>
  <view
    :class="rootClass"
    role="row"
    data-scope="pricing-comparison-row"
    :data-highlight="highlight ? 'true' : 'false'"
  >
    <view :class="`mk-${designId}-pricing-comparison-row__feature`">
      <text :class="`mk-${designId}-pricing-comparison-row__label`">{{ feature }}</text>
      <text v-if="description" :class="`mk-${designId}-pricing-comparison-row__desc`">
        {{ description }}
      </text>
    </view>

    <view :class="`mk-${designId}-pricing-comparison-row__values`">
      <view
        v-for="cell in values"
        :key="cell.planId"
        :class="[
          `mk-${designId}-pricing-comparison-row__cell`,
          cell.featured ? 'mk-featured' : '',
        ]"
        :data-plan-id="cell.planId"
        :data-included="typeof cell.value === 'boolean' ? String(cell.value) : undefined"
      >
        <text :class="`mk-${designId}-pricing-comparison-row__cell-text`">
          {{ formatCellValue(cell.value) }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkPricingComparisonCell {
  planId: string;
  value: boolean | string | number;
  featured?: boolean;
}

export interface MkPricingComparisonRowProps {
  /** Zero-blur pricing comparison matrix row SFC template for uni-app easycom. */
  designId?: string;
  feature: string;
  description?: string;
  values: MkPricingComparisonCell[];
  highlight?: boolean;
  includedSymbol?: string;
  excludedSymbol?: string;
}

const props = withDefaults(defineProps<MkPricingComparisonRowProps>(), {
  designId: 'solid',
  description: '',
  highlight: false,
  includedSymbol: '✓',
  excludedSymbol: '—',
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-pricing-comparison-row__root`,
    props.highlight ? 'mk-highlight' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function formatCellValue(value: boolean | string | number): string {
  if (typeof value === 'boolean') {
    return value ? props.includedSymbol : props.excludedSymbol;
  }
  return String(value);
}
</script>
