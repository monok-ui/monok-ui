<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="planName"
    data-scope="team-seat-meter"
    :data-tone="tone"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-team-seat-meter__head`">
      <text :class="`mk-${designId}-team-seat-meter__plan`">{{ planName }}</text>
      <text :class="`mk-${designId}-team-seat-meter__summary`">
        {{ safeUsed }}/{{ safeTotal }} seats
      </text>
    </view>

    <view
      :class="`mk-${designId}-team-seat-meter__track`"
      role="progressbar"
      :aria-valuenow="safeUsed"
      aria-valuemin="0"
      :aria-valuemax="safeTotal"
    >
      <view
        :class="`mk-${designId}-team-seat-meter__fill`"
        :style="{ inlineSize: `${percent}%` }"
      />
    </view>

    <view :class="`mk-${designId}-team-seat-meter__footer`">
      <text :class="`mk-${designId}-team-seat-meter__meta`">
        {{ percent }}% assigned<template v-if="safePending > 0"> · {{ safePending }} pending</template>
      </text>
      <view
        v-if="actionLabel"
        :class="`mk-${designId}-team-seat-meter__action`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleManage"
      >
        <text>{{ actionLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkTeamSeatTone = 'normal' | 'warning' | 'danger';

export interface MkTeamSeatMeterProps {
  /** Zero-blur team seat allocation meter SFC template for uni-app easycom. */
  designId?: string;
  planName: string;
  usedSeats: number;
  totalSeats: number;
  pendingInvites?: number;
  warningThreshold?: number;
  dangerThreshold?: number;
  actionLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkTeamSeatMeterProps>(), {
  designId: 'solid',
  pendingInvites: 0,
  warningThreshold: 80,
  dangerThreshold: 95,
  actionLabel: 'Manage seats',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'manage'): void;
}>();

const safeTotal = computed(() =>
  Number.isFinite(props.totalSeats) && props.totalSeats > 0 ? Math.floor(props.totalSeats) : 0
);

const safeUsed = computed(() => {
  if (!Number.isFinite(props.usedSeats)) return 0;
  const raw = Math.max(0, Math.floor(props.usedSeats));
  return safeTotal.value > 0 ? Math.min(safeTotal.value, raw) : raw;
});

const safePending = computed(() =>
  Number.isFinite(props.pendingInvites) && props.pendingInvites > 0
    ? Math.floor(props.pendingInvites)
    : 0
);

const percent = computed(() => {
  if (safeTotal.value <= 0) return safeUsed.value > 0 ? 100 : 0;
  return Math.min(100, Math.max(0, Math.round((safeUsed.value / safeTotal.value) * 100)));
});

const tone = computed<MkTeamSeatTone>(() => {
  if (percent.value >= props.dangerThreshold) return 'danger';
  if (percent.value >= props.warningThreshold) return 'warning';
  return 'normal';
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-team-seat-meter__root`,
    `mk-tone-${tone.value}`,
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleManage() {
  if (props.disabled) return;
  emit('manage');
}
</script>
