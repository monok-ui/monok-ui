<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="label || flagKey"
    data-scope="feature-flag-row"
    :data-enabled="String(enabled)"
    :data-disabled="String(disabled)"
  >
    <view :class="`mk-${designId}-feature-flag-row__main`" @tap.stop="handleInspect">
      <view :class="`mk-${designId}-feature-flag-row__head`">
        <text :class="`mk-${designId}-feature-flag-row__label`">{{ label || flagKey }}</text>
        <text v-if="environment" :class="`mk-${designId}-feature-flag-row__env`">
          {{ environment }}
        </text>
        <text v-if="hasRollout" :class="`mk-${designId}-feature-flag-row__rollout`">
          {{ clampedRollout }}%
        </text>
      </view>
      <text :class="`mk-${designId}-feature-flag-row__key`">{{ flagKey }}</text>
      <text v-if="description" :class="`mk-${designId}-feature-flag-row__desc`">
        {{ description }}
      </text>
    </view>

    <view :class="`mk-${designId}-feature-flag-row__actions`">
      <view
        :class="[
          `mk-${designId}-feature-flag-row__toggle`,
          enabled ? 'mk-on' : 'mk-off',
        ]"
        role="switch"
        :aria-checked="String(enabled)"
        :aria-disabled="disabled || readonly ? 'true' : undefined"
        :hover-class="disabled || readonly ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleToggle"
      >
        <text>{{ enabled ? onLabel : offLabel }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export interface MkFeatureFlagRowProps {
  /** Zero-blur feature flag toggle row SFC template for uni-app easycom. */
  designId?: string;
  flagKey: string;
  label?: string;
  description?: string;
  enabled?: boolean;
  environment?: string;
  rolloutPercent?: number;
  disabled?: boolean;
  readonly?: boolean;
  onLabel?: string;
  offLabel?: string;
}

const props = withDefaults(defineProps<MkFeatureFlagRowProps>(), {
  designId: 'solid',
  label: '',
  description: '',
  enabled: false,
  environment: '',
  rolloutPercent: -1,
  disabled: false,
  readonly: false,
  onLabel: 'On',
  offLabel: 'Off',
});

const emit = defineEmits<{
  (e: 'toggle', detail: { flagKey: string; enabled: boolean }): void;
  (e: 'inspect', flagKey: string): void;
}>();

const hasRollout = computed(
  () => Number.isFinite(props.rolloutPercent) && props.rolloutPercent >= 0
);

const clampedRollout = computed(() =>
  Math.min(100, Math.max(0, Math.round(props.rolloutPercent)))
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-feature-flag-row__root`,
    props.enabled ? 'mk-enabled' : 'mk-disabled-flag',
    props.disabled ? 'mk-disabled' : '',
    props.readonly ? 'mk-readonly' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleToggle() {
  if (props.disabled || props.readonly) return;
  emit('toggle', { flagKey: props.flagKey, enabled: !props.enabled });
}

function handleInspect() {
  if (props.disabled) return;
  emit('inspect', props.flagKey);
}
</script>
