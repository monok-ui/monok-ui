<template>
  <view
    :class="rootClass"
    role="region"
    :aria-label="title"
    data-scope="csp-status-card"
    :data-safe="report.isStrictSafe ? 'true' : 'false'"
    :data-finding-count="report.findings.length"
  >
    <view :class="`mk-${designId}-csp-status-card__header`" data-part="header">
      <text :class="`mk-${designId}-csp-status-card__title`" data-part="title">{{ title }}</text>
      <text :class="`mk-${designId}-csp-status-card__verdict`" data-part="verdict">
        {{ report.isStrictSafe ? 'Strict Safe' : 'Needs Review' }}
      </text>
    </view>
    <text
      v-if="report.directives.length > 0"
      :class="`mk-${designId}-csp-status-card__meta`"
      data-part="meta"
    >
      {{ report.directives.length }} directives parsed
    </text>
    <view
      v-if="report.findings.length > 0"
      :class="`mk-${designId}-csp-status-card__findings`"
      data-part="findings"
    >
      <text
        v-for="(item, idx) in report.findings"
        :key="`${item.directive}-${item.code}-${idx}`"
        :class="`mk-${designId}-csp-status-card__finding`"
        data-part="finding"
      >
        {{ item.directive }}: {{ item.code }}
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { auditMpCspPolicy } from '@monok-ui/mp/csp-policy';

export interface MkCspStatusCardProps {
  /** Zero-blur CSP Level 3 policy status summary card SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  policy?: string;
}

const props = withDefaults(defineProps<MkCspStatusCardProps>(), {
  designId: 'solid',
  title: 'Content Security Policy',
  policy: '',
});

const report = computed(() => auditMpCspPolicy(props.policy));

const rootClass = computed(() =>
  [
    `mk-${props.designId}-csp-status-card__root`,
    report.value.isStrictSafe ? 'mk-safe' : 'mk-warning',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
