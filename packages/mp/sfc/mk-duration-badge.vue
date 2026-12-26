<template>
  <view
    :class="rootClass"
    role="status"
    :aria-label="ariaLabel"
    data-scope="duration-badge"
    :data-ms="safeMs"
    :data-compact="compact ? 'true' : 'false'"
    :data-max-units="safeMaxUnits"
    :data-valid="isValid ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-duration-badge__label`" data-part="label">
      {{ formatted }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { formatMpDurationMs } from '@monok-ui/mp/duration-format';

export interface MkDurationBadgeProps {
  /** Zero-blur humanized millisecond duration badge SFC template for uni-app easycom. */
  designId?: string;
  ms: number;
  maxUnits?: number;
  compact?: boolean;
}

const props = withDefaults(defineProps<MkDurationBadgeProps>(), {
  designId: 'solid',
  maxUnits: 2,
  compact: true,
});

const isValid = computed(() => Number.isFinite(props.ms));

const safeMs = computed(() => (isValid.value ? Math.max(0, Math.floor(Math.abs(props.ms))) : 0));

const safeMaxUnits = computed(() =>
  Number.isFinite(props.maxUnits) && props.maxUnits >= 1 ? Math.floor(props.maxUnits) : 2
);

const formatted = computed(() =>
  formatMpDurationMs(props.ms, {
    maxUnits: safeMaxUnits.value,
    compact: props.compact,
  })
);

const ariaLabel = computed(() => `${formatted.value} (${safeMs.value} ms)`);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-duration-badge__root`,
    props.compact ? 'mk-compact' : 'mk-verbose',
    isValid.value ? '' : 'mk-invalid',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
