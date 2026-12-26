<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="title"
    data-scope="audit-export-card"
    :data-neutralize="neutralizeFormulas ? 'true' : 'false'"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-audit-export-card__head`">
      <text :class="`mk-${designId}-audit-export-card__title`">{{ title }}</text>
      <text :class="`mk-${designId}-audit-export-card__format`">{{ formatLabel }}</text>
    </view>

    <view :class="`mk-${designId}-audit-export-card__meta`">
      <text :class="`mk-${designId}-audit-export-card__count`">
        {{ safeRowCount }} rows
      </text>
      <text :class="`mk-${designId}-audit-export-card__shield`">
        {{ neutralizeFormulas ? 'Formula-safe' : 'Raw cells' }}
      </text>
    </view>

    <view v-if="samplePreview" :class="`mk-${designId}-audit-export-card__preview`">
      <text :class="`mk-${designId}-audit-export-card__code`" selectable>
        {{ samplePreview }}
      </text>
    </view>

    <view v-if="actionLabel" :class="`mk-${designId}-audit-export-card__footer`">
      <view
        :class="`mk-${designId}-audit-export-card__action`"
        role="button"
        :aria-disabled="disabled ? 'true' : undefined"
        :hover-class="disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleExport"
      >
        <text>{{ actionLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const DANGEROUS_LEAD_RE = /^[=+\-@\t\r\n\uFF1D\uFF0B\uFF0D\uFF20]/;
const NEEDS_QUOTES_RE = /[,"\r\n]/;

function escapeCsvCell(
  value: string | number | boolean | null | undefined,
  options: { readonly neutralizeFormulas?: boolean } = {}
): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const neutralize = options.neutralizeFormulas !== false;
  const shouldNeutralize = neutralize && DANGEROUS_LEAD_RE.test(raw);
  const neutralized = shouldNeutralize ? `'${raw}` : raw;
  if (!shouldNeutralize && !NEEDS_QUOTES_RE.test(neutralized)) {
    return neutralized;
  }
  return `"${neutralized.replace(/"/g, '""')}"`;
}

export interface MkAuditExportCardProps {
  /** Zero-blur audit log CSV export card SFC template for uni-app easycom. */
  designId?: string;
  title: string;
  rowCount: number;
  formatLabel?: string;
  neutralizeFormulas?: boolean;
  sampleCell?: string;
  actionLabel?: string;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkAuditExportCardProps>(), {
  designId: 'solid',
  formatLabel: 'CSV · RFC 4180',
  neutralizeFormulas: true,
  sampleCell: '',
  actionLabel: 'Export CSV',
  disabled: false,
});

const emit = defineEmits<{
  (e: 'export'): void;
}>();

const safeRowCount = computed(() =>
  Number.isFinite(props.rowCount) && props.rowCount > 0 ? Math.floor(props.rowCount) : 0
);

const samplePreview = computed(() => {
  if (!props.sampleCell) return '';
  return escapeCsvCell(props.sampleCell, { neutralizeFormulas: props.neutralizeFormulas });
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-audit-export-card__root`,
    props.neutralizeFormulas ? 'mk-safe' : 'mk-raw',
    props.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleExport() {
  if (props.disabled) return;
  emit('export');
}
</script>
