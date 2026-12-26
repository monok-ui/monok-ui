<script setup lang="ts">
import { computed } from 'vue';
import './usage-quota-bar.css';

const props = withDefaults(
  defineProps<{
    label: string;
    used: number;
    limit: number;
    unit?: string;
    periodLabel?: string;
    upgradeLabel?: string;
    showUpgrade?: boolean;
  }>(),
  {
    unit: '',
    upgradeLabel: 'Upgrade plan',
    showUpgrade: false,
  }
);

const emit = defineEmits<{ upgrade: [] }>();
const safeLimit = computed(() => (Number.isFinite(props.limit) && props.limit > 0 ? props.limit : 1));
const safeUsed = computed(() => (Number.isFinite(props.used) ? Math.max(0, props.used) : 0));
const pct = computed(() => Math.min(100, Math.round((safeUsed.value / safeLimit.value) * 100)));
const tone = computed(() =>
  pct.value >= 90 ? 'danger' : pct.value >= 75 ? 'warning' : 'normal'
);
</script>

<template>
  <section class="mk-cm-quota" :data-tone="tone" :aria-label="label">
    <div class="mk-cm-quota-head">
      <span class="mk-cm-quota-label">{{ label }}</span>
      <span class="mk-cm-quota-value">
        {{ safeUsed.toLocaleString() }} / {{ safeLimit.toLocaleString() }}{{ unit ? ' ' + unit : '' }} ({{ pct }}%)
      </span>
    </div>
    <div
      role="progressbar"
      :aria-valuemin="0"
      :aria-valuemax="safeLimit"
      :aria-valuenow="Math.min(safeUsed, safeLimit)"
      :aria-label="label"
      class="mk-cm-quota-track"
    >
      <div class="mk-cm-quota-fill" :data-tone="tone" :style="{ inlineSize: pct + '%' }" />
    </div>
    <div class="mk-cm-quota-foot">
      <span class="mk-cm-quota-period">{{ periodLabel ?? 'Current billing cycle' }}</span>
      <button v-if="showUpgrade" type="button" class="mk-cm-quota-btn" @click="emit('upgrade')">
        {{ upgradeLabel }}
      </button>
    </div>
  </section>
</template>
