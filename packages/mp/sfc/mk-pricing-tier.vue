<template>
  <view
    :class="rootClass"
    data-scope="pricing-tier"
    :data-recommended="String(recommended)"
  >
    <view :class="`mk-${designId}-pricing-tier__header`">
      <text :class="`mk-${designId}-pricing-tier__name`">{{ name }}</text>
      <text v-if="badge" :class="`mk-${designId}-pricing-tier__badge`">{{ badge }}</text>
    </view>

    <view :class="`mk-${designId}-pricing-tier__price-row`">
      <text :class="`mk-${designId}-pricing-tier__price`">{{ price }}</text>
      <text v-if="period" :class="`mk-${designId}-pricing-tier__period`">{{ period }}</text>
    </view>

    <text v-if="description" :class="`mk-${designId}-pricing-tier__description`">
      {{ description }}
    </text>

    <view v-if="features.length > 0" :class="`mk-${designId}-pricing-tier__features`" role="list">
      <view
        v-for="(feature, idx) in features"
        :key="`${feature}-${idx}`"
        :class="`mk-${designId}-pricing-tier__feature`"
        role="listitem"
      >
        <text :class="`mk-${designId}-pricing-tier__check`" aria-hidden="true">✓</text>
        <text>{{ feature }}</text>
      </view>
    </view>

    <view
      v-if="ctaLabel"
      :class="`mk-${designId}-pricing-tier__cta`"
      role="button"
      :aria-disabled="disabled ? 'true' : undefined"
      :hover-class="disabled ? '' : 'mk-pressed'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleSelect"
    >
      <text>{{ ctaLabel }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkPricingTierProps {
  /** Zero-blur pricing tier card SFC template for uni-app easycom. */
  designId?: string;
  tierId?: string;
  name: string;
  price: string;
  period?: string;
  description?: string;
  badge?: string;
  recommended?: boolean;
  features?: string[];
  ctaLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkPricingTierProps>(), {
  designId: 'solid',
  tierId: '',
  period: '',
  description: '',
  badge: '',
  recommended: false,
  features: () => [],
  ctaLabel: '',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'select', tierId: string): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-pricing-tier__root`,
    props.recommended ? 'mk-tier-recommended' : '',
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleSelect() {
  if (props.disabled) return;
  emit('select', props.tierId || props.name);
}
</script>
