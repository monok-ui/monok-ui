<template>
  <view
    :class="rootClass"
    role="status"
    data-scope="csp-audit-badge"
    :data-safe="report.isStrictSafe ? 'true' : 'false'"
    :data-finding-count="report.findings.length"
    :data-directive-count="report.directives.length"
  >
    <text :class="`mk-${designId}-csp-audit-badge__status`" data-part="status">
      {{ statusLabel }}
    </text>
    <text
      v-if="summaryLabel"
      :class="`mk-${designId}-csp-audit-badge__summary`"
      data-part="summary"
    >
      {{ summaryLabel }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { auditMpCspPolicy } from '@monok-ui/mp/csp-policy';

export interface MkCspAuditBadgeProps {
  /** Zero-blur W3C CSP Level 3 security audit badge SFC template for uni-app easycom. */
  designId?: string;
  policy?: string;
  showDirectiveCount?: boolean;
}

const props = withDefaults(defineProps<MkCspAuditBadgeProps>(), {
  designId: 'solid',
  policy: '',
  showDirectiveCount: true,
});

const report = computed(() => auditMpCspPolicy(props.policy));

const statusLabel = computed(() => {
  if (report.value.isStrictSafe) return 'Strict CSP';
  const count = report.value.findings.length;
  return `${count} ${count === 1 ? 'finding' : 'findings'}`;
});

const summaryLabel = computed(() => {
  if (!props.showDirectiveCount) return '';
  if (report.value.directives.length === 0) return '';
  return `${report.value.directives.length} dirs`;
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-csp-audit-badge__root`,
    report.value.isStrictSafe ? 'mk-safe' : 'mk-unsafe',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
