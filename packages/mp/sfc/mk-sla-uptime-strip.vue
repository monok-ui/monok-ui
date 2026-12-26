<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="ariaLabel"
    data-scope="sla-uptime-strip"
  >
    <view :class="`mk-${designId}-sla-uptime-strip__header`">
      <text :class="`mk-${designId}-sla-uptime-strip__label`">{{ label }}</text>
      <text :class="`mk-${designId}-sla-uptime-strip__percent`">{{ uptimeText }}</text>
    </view>

    <view :class="`mk-${designId}-sla-uptime-strip__bars`">
      <view
        v-for="(seg, idx) in segments"
        :key="seg.id ?? idx"
        :class="[
          `mk-${designId}-sla-uptime-strip__bar`,
          `mk-status-${seg.status}`,
        ]"
        :data-status="seg.status"
        :aria-label="seg.label || seg.status"
      />
    </view>

    <view v-if="startLabel || endLabel" :class="`mk-${designId}-sla-uptime-strip__footer`">
      <text :class="`mk-${designId}-sla-uptime-strip__caption`">{{ startLabel }}</text>
      <text :class="`mk-${designId}-sla-uptime-strip__caption`">{{ endLabel }}</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkSlaStatus = 'operational' | 'degraded' | 'outage' | 'unknown';

export interface MkSlaSegment {
  id?: string;
  status: MkSlaStatus;
  label?: string;
}

export interface MkSlaUptimeStripProps {
  /** Zero-blur SLA uptime status strip SFC template for uni-app easycom. */
  designId?: string;
  label: string;
  segments: MkSlaSegment[];
  uptimePercent?: number;
  startLabel?: string;
  endLabel?: string;
  ariaLabel?: string;
}

const props = withDefaults(defineProps<MkSlaUptimeStripProps>(), {
  designId: 'solid',
  startLabel: '',
  endLabel: '',
  ariaLabel: 'Service uptime history',
});

const uptimeText = computed(() => {
  if (props.uptimePercent !== undefined && Number.isFinite(props.uptimePercent)) {
    const clamped = Math.max(0, Math.min(100, props.uptimePercent));
    return `${clamped.toFixed(2)}%`;
  }
  const known = props.segments.filter((s) => s.status !== 'unknown');
  if (known.length === 0) return '—';
  const okCount = known.filter((s) => s.status === 'operational').length;
  return `${((okCount / known.length) * 100).toFixed(2)}%`;
});

const rootClass = computed(() => `mk-${props.designId}-sla-uptime-strip__root`);
</script>
