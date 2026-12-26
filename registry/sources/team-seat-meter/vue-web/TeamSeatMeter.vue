<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    planName: string;
    usedSeats: number;
    totalSeats: number;
    pendingInvites?: number;
    pricePerSeat?: string;
  }>(),
  { pendingInvites: 0 }
);

const safeTotal = computed(() =>
  Number.isFinite(props.totalSeats) && props.totalSeats > 0 ? Math.floor(props.totalSeats) : 1
);
const safeUsed = computed(() =>
  Number.isFinite(props.usedSeats) && props.usedSeats > 0 ? Math.floor(props.usedSeats) : 0
);
const safePending = computed(() =>
  Number.isFinite(props.pendingInvites) && props.pendingInvites > 0 ? Math.floor(props.pendingInvites) : 0
);
const usedPct = computed(() => Math.min(100, Math.round((safeUsed.value / safeTotal.value) * 100)));
const pendingPct = computed(() =>
  Math.min(100 - usedPct.value, Math.round((safePending.value / safeTotal.value) * 100))
);
const available = computed(() => Math.max(0, safeTotal.value - safeUsed.value - safePending.value));
</script>

<template>
  <article class="mk-cm-seat">
    <header class="mk-cm-seat-head">
      <span class="mk-cm-seat-plan">{{ planName }}</span>
      <span v-if="pricePerSeat" class="mk-cm-seat-price">{{ pricePerSeat }}</span>
    </header>
    <div class="mk-cm-seat-nums">
      <span>
        {{ safeUsed }} active<template v-if="safePending > 0"> · {{ safePending }} pending</template> / {{ safeTotal }} seats
      </span>
      <span class="mk-cm-seat-avail">{{ available }} available</span>
    </div>
    <div
      role="progressbar"
      :aria-label="`${planName} seat usage`"
      aria-valuemin="0"
      :aria-valuemax="safeTotal"
      :aria-valuenow="Math.min(safeTotal, safeUsed + safePending)"
      class="mk-cm-seat-track"
    >
      <div class="mk-cm-seat-fill" :style="{ '--mk-seat-used': `${usedPct}%` }" />
      <div v-if="pendingPct > 0" class="mk-cm-seat-pending" :style="{ '--mk-seat-pending': `${pendingPct}%` }" />
    </div>
  </article>
</template>
