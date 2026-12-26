<template>
  <view
    :class="rootClass"
    data-scope="billing-cycle-card"
    :data-interval="interval"
  >
    <view :class="`mk-${designId}-billing-cycle-card__header`">
      <text :class="`mk-${designId}-billing-cycle-card__plan`">{{ planName }}</text>
      <text v-if="badge" :class="`mk-${designId}-billing-cycle-card__badge`">{{ badge }}</text>
    </view>

    <view :class="`mk-${designId}-billing-cycle-card__pricing`">
      <text :class="`mk-${designId}-billing-cycle-card__amount`">{{ amountLabel }}</text>
      <text :class="`mk-${designId}-billing-cycle-card__period`">/{{ intervalLabel }}</text>
    </view>

    <text v-if="renewalDate" :class="`mk-${designId}-billing-cycle-card__renewal`">
      Renews {{ renewalDate }}
    </text>

    <view
      v-if="actionLabel"
      :class="`mk-${designId}-billing-cycle-card__action`"
      role="button"
      hover-class="mk-pressed"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="emit('manage')"
    >
      <text>{{ actionLabel }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkBillingInterval = 'monthly' | 'annual';

export interface MkBillingCycleCardProps {
  /** Zero-blur billing cycle summary card SFC template for uni-app easycom. */
  designId?: string;
  planName: string;
  amountLabel: string;
  interval?: MkBillingInterval;
  renewalDate?: string;
  badge?: string;
  actionLabel?: string;
}

const props = withDefaults(defineProps<MkBillingCycleCardProps>(), {
  designId: 'solid',
  interval: 'monthly',
  renewalDate: '',
  badge: '',
  actionLabel: 'Manage billing',
});

const emit = defineEmits<{
  (e: 'manage'): void;
}>();

const intervalLabel = computed(() => (props.interval === 'annual' ? 'year' : 'month'));
const rootClass = computed(() => `mk-${props.designId}-billing-cycle-card__root`);
</script>
