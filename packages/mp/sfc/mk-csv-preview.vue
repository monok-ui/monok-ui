<template>
  <view
    :class="rootClass"
    data-scope="csv-preview"
    :data-neutralize="neutralize ? 'true' : 'false'"
    :data-neutralized="isNeutralized ? 'true' : 'false'"
    :data-empty="rawString === '' ? 'true' : 'false'"
  >
    <text :class="`mk-${designId}-csv-preview__output`" data-part="output" selectable>
      {{ displayText }}
    </text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { escapeMpCsvCell } from '@monok-ui/mp/csv-safe';

const DANGEROUS_LEAD_RE = /^[=+\-@\t\r\n\uFF1D\uFF0B\uFF0D\uFF20]/;

export interface MkCsvPreviewProps {
  /** Zero-blur RFC 4180 + OWASP safe CSV cell preview SFC template for uni-app easycom. */
  designId?: string;
  value: string | number | boolean | null | undefined;
  neutralize?: boolean;
  placeholder?: string;
}

const props = withDefaults(defineProps<MkCsvPreviewProps>(), {
  designId: 'solid',
  neutralize: true,
  placeholder: '',
});

const rawString = computed(() =>
  props.value === null || props.value === undefined ? '' : String(props.value)
);

const isNeutralized = computed(
  () => props.neutralize && DANGEROUS_LEAD_RE.test(rawString.value)
);

const displayText = computed(() => {
  if (rawString.value === '') return props.placeholder;
  return escapeMpCsvCell(props.value, { neutralizeFormulas: props.neutralize });
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-csv-preview__root`,
    isNeutralized.value ? 'mk-neutralized' : '',
    rawString.value === '' ? 'mk-empty' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
