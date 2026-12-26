<template>
  <view
    :class="rootClass"
    role="article"
    :aria-label="`${description} ${subtotal}`"
    data-scope="invoice-line-item"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-invoice-line-item__main`">
      <text :class="`mk-${designId}-invoice-line-item__title`">{{ description }}</text>
      <view :class="`mk-${designId}-invoice-line-item__meta`">
        <text>{{ quantityLabel }} {{ quantity }}</text>
        <text>{{ unitLabel }} {{ unitPrice }}</text>
      </view>
    </view>

    <view :class="`mk-${designId}-invoice-line-item__amounts`">
      <text v-if="taxLabel" :class="`mk-${designId}-invoice-line-item__tax`">{{ taxLabel }}</text>
      <text :class="`mk-${designId}-invoice-line-item__total`">{{ subtotal }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkInvoiceLineItemProps {
  /** Zero-blur billing invoice line-item SFC template for uni-app easycom. */
  designId?: string;
  description: string;
  quantity: number;
  unitPrice: string;
  subtotal: string;
  taxLabel?: string;
  quantityLabel?: string;
  unitLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkInvoiceLineItemProps>(), {
  designId: 'solid',
  taxLabel: '',
  quantityLabel: 'Qty',
  unitLabel: 'Unit',
  disabled: false,
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-invoice-line-item__root`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
