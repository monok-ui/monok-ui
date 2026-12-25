<template>
  <view
    :class="rootClass"
    role="meter"
    :aria-label="label || 'Password strength'"
    :aria-valuemin="0"
    :aria-valuemax="4"
    :aria-valuenow="result.score"
    :aria-valuetext="`${result.label} (${result.score} of 4)`"
    :data-level="result.level"
    :data-score="String(result.score)"
  >
    <view :class="`mk-${designId}-password-strength__track`">
      <view
        :class="indicatorClass"
        :data-level="result.level"
        :style="{ inlineSize: `${result.percent}%` }"
      />
    </view>
    <view :class="`mk-${designId}-password-strength__meta`">
      <text v-if="label" :class="`mk-${designId}-password-strength__label`">{{ label }}</text>
      <text
        :class="`mk-${designId}-password-strength__level`"
        :data-level="result.level"
      >
        {{ result.label }}
      </text>
    </view>
    <view v-if="showChecklist" :class="`mk-${designId}-password-strength__checks`">
      <text
        :class="`mk-${designId}-password-strength__check`"
        :data-met="String(result.checks.minLength)"
      >
        {{ result.checks.minLength ? '✓' : '·' }} {{ safeMinLength }}+ chars
      </text>
      <text
        :class="`mk-${designId}-password-strength__check`"
        :data-met="String(result.checks.hasLower && result.checks.hasUpper)"
      >
        {{ result.checks.hasLower && result.checks.hasUpper ? '✓' : '·' }} Mixed case
      </text>
      <text
        :class="`mk-${designId}-password-strength__check`"
        :data-met="String(result.checks.hasDigit)"
      >
        {{ result.checks.hasDigit ? '✓' : '·' }} Number
      </text>
      <text
        :class="`mk-${designId}-password-strength__check`"
        :data-met="String(result.checks.hasSymbol)"
      >
        {{ result.checks.hasSymbol ? '✓' : '·' }} Symbol
      </text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { evaluateMpPasswordStrength } from '@monok-ui/mp/password-strength';

export interface MkPasswordStrengthProps {
  /** Zero-DOM password strength meter SFC template for uni-app easycom. */
  designId?: string;
  value?: string;
  minLength?: number;
  label?: string;
  showChecklist?: boolean;
}

const props = withDefaults(defineProps<MkPasswordStrengthProps>(), {
  designId: 'solid',
  value: '',
  minLength: 8,
  label: '',
  showChecklist: false,
});

const safeMinLength = computed(() =>
  Number.isFinite(props.minLength) ? Math.max(4, Math.floor(props.minLength)) : 8
);

const result = computed(() =>
  evaluateMpPasswordStrength(props.value, safeMinLength.value)
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-password-strength__root`,
    `mk-level-${result.value.level}`,
  ].join(' ')
);

const indicatorClass = computed(() =>
  [
    `mk-${props.designId}-password-strength__indicator`,
    `mk-level-${result.value.level}`,
  ].join(' ')
);
</script>
