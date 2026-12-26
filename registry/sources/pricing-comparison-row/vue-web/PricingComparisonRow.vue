<script setup lang="ts">
export type ComparisonCellValue = boolean | string;

withDefaults(
  defineProps<{
    feature: string;
    description?: string;
    values: ComparisonCellValue[];
    planNames?: string[];
  }>(),
  { planNames: () => [] }
);
</script>

<template>
  <div role="row" class="mk-cm-cmp-row">
    <div role="rowheader" class="mk-cm-cmp-feature">
      <span class="mk-cm-cmp-name">{{ feature }}</span>
      <span v-if="description" class="mk-cm-cmp-desc">{{ description }}</span>
    </div>
    <div class="mk-cm-cmp-cells">
      <span
        v-for="(val, idx) in values"
        :key="idx"
        role="cell"
        class="mk-cm-cmp-cell"
        :data-included="typeof val === 'boolean' ? (val ? 'true' : 'false') : undefined"
        :aria-label="
          typeof val === 'boolean'
            ? `${planNames[idx] ? planNames[idx] + ': ' : ''}${val ? 'Included' : 'Not included'}`
            : `${planNames[idx] ? planNames[idx] + ': ' : ''}${val}`
        "
      >
        {{ typeof val === 'boolean' ? (val ? '✓' : '—') : val }}
      </span>
    </div>
  </div>
</template>
