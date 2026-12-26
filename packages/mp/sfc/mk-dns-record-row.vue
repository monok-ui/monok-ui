<template>
  <view
    :class="rootClass"
    role="article"
    :aria-label="`${recordType} ${host}`"
    data-scope="dns-record-row"
    :data-type="recordType"
    :data-propagated="String(propagated)"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-dns-record-row__main`">
      <text :class="`mk-${designId}-dns-record-row__type`">{{ recordType }}</text>
      <text :class="`mk-${designId}-dns-record-row__host`">{{ host }}</text>
      <text :class="`mk-${designId}-dns-record-row__value`">{{ recordValue }}</text>
    </view>

    <view :class="`mk-${designId}-dns-record-row__meta`">
      <text :class="`mk-${designId}-dns-record-row__ttl`">TTL {{ ttlSeconds }}s</text>
      <text
        :class="[
          `mk-${designId}-dns-record-row__status`,
          propagated ? 'mk-propagated' : 'mk-pending',
        ]"
      >
        {{ propagated ? propagatedLabel : pendingLabel }}
      </text>
      <view
        v-if="showCopy"
        :class="`mk-${designId}-dns-record-row__btn`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleCopy"
      >
        <text>{{ copyLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkDnsRecordType = 'A' | 'AAAA' | 'CNAME' | 'MX' | 'TXT';

export interface MkDnsRecordRowProps {
  /** Zero-blur DNS record row SFC template for uni-app easycom. */
  designId?: string;
  recordType: MkDnsRecordType;
  host: string;
  recordValue: string;
  ttlSeconds?: number;
  propagated?: boolean;
  propagatedLabel?: string;
  pendingLabel?: string;
  showCopy?: boolean;
  copyLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkDnsRecordRowProps>(), {
  designId: 'solid',
  ttlSeconds: 300,
  propagated: true,
  propagatedLabel: 'Propagated',
  pendingLabel: 'Pending',
  showCopy: true,
  copyLabel: 'Copy',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'copy', recordValue: string): void;
}>();

const rootClass = computed(() =>
  [
    `mk-${props.designId}-dns-record-row__root`,
    `mk-type-${props.recordType.toLowerCase()}`,
    props.propagated ? 'mk-propagated' : 'mk-pending',
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleCopy() {
  if (props.disabled) return;
  emit('copy', props.recordValue);
}
</script>
