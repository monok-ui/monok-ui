<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="hsts-status-badge"
    :data-valid="policy !== null ? 'true' : 'false'"
    :data-preload-eligible="policy?.preloadEligible ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-hsts-status-badge__status`" data-part="status">
      {{ statusLabel }}
    </text>
    <text
      v-if="policy && showMaxAge"
      :class="`mk-${designId}-hsts-status-badge__summary`"
      data-part="summary"
    >
      max-age={{ policy.maxAge }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { parseMpHstsHeader } from '@monok-ui/mp/hsts-header';

export interface MkHstsStatusBadgeProps {
  /** Zero-DOM RFC 6797 HSTS status & preload-eligibility badge SFC template for uni-app easycom. */
  designId?: string;
  header?: string;
  showMaxAge?: boolean;
}

const props = withDefaults(defineProps<MkHstsStatusBadgeProps>(), {
  designId: 'solid',
  header: '',
  showMaxAge: true,
});

const policy = computed(() => parseMpHstsHeader(props.header));

const statusLabel = computed(() => {
  if (!policy.value) return 'Invalid HSTS';
  if (policy.value.preloadEligible) return 'Preload ready';
  return 'HSTS active';
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-hsts-status-badge__root`,
    policy.value?.preloadEligible ? 'mk-preload' : policy.value ? 'mk-active' : 'mk-invalid',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
