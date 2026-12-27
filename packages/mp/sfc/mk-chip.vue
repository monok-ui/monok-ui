<template>
  <view :class="rootClass">
    <view
      :class="triggerClass"
      :hover-class="isInteractive && !disabled ? 'mk-pressed' : 'none'"
      :hover-start-time="0"
      :hover-stay-time="90"
      :role="isInteractive ? 'button' : undefined"
      :aria-pressed="isInteractive ? selected : undefined"
      :aria-disabled="isInteractive && disabled ? true : undefined"
      @tap="onToggle"
    >
      <view v-if="$slots.icon" :class="part('chip', 'icon')" aria-hidden="true">
        <slot name="icon" />
      </view>
      <text :class="part('chip', 'label')">
        <slot>{{ label }}</slot>
      </text>
    </view>
    <view
      v-if="isRemovable"
      :class="part('chip', 'remove', { disabled })"
      role="button"
      :aria-label="removeAriaLabel"
      :aria-disabled="disabled ? true : undefined"
      @tap.stop="onRemoveClick"
    >
      <view :class="part('chip', 'remove-mark')" aria-hidden="true" />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { formatMessage } from '@monok-ui/core/i18n';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkChipProps {
  /** Optional label text when not using the default slot. */
  label?: string;
  /** Whether the chip is currently selected. */
  selected?: boolean;
  /** Enables toggle button mode (`aria-pressed`). */
  interactive?: boolean;
  /** Shows a remove button beside the label. */
  removable?: boolean;
  /** Callback run with the next selected state on tap. */
  onSelectedChange?: (selected: boolean) => void;
  /** Callback run when the remove button is tapped. */
  onRemove?: () => void;
  /** Disables toggling and removing the chip. */
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkChipProps>(), {
  label: undefined,
  selected: false,
  interactive: undefined,
  removable: undefined,
  onSelectedChange: undefined,
  onRemove: undefined,
  disabled: false,
});

const emit = defineEmits<{
  (e: 'update:selected', selected: boolean): void;
  (e: 'selected-change', selected: boolean): void;
  (e: 'remove'): void;
}>();

const isInteractive = computed(() => props.interactive ?? Boolean(props.onSelectedChange));
const isRemovable = computed(() => props.removable ?? Boolean(props.onRemove));

const removeAriaLabel = computed(() =>
  formatMessage(theme.value.messages.removeItem, { label: props.label ?? '' }).trim()
);

const rootClass = computed(() =>
  part('chip', 'root', {
    selected: props.selected,
    disabled: props.disabled,
    interactive: isInteractive.value,
    removable: isRemovable.value,
  })
);

const triggerClass = computed(() =>
  part('chip', 'trigger', {
    selected: props.selected,
    disabled: props.disabled,
  })
);

const onToggle = () => {
  if (!isInteractive.value || props.disabled) return;
  const next = !props.selected;
  props.onSelectedChange?.(next);
  emit('update:selected', next);
  emit('selected-change', next);
};

const onRemoveClick = () => {
  if (!isRemovable.value || props.disabled) return;
  props.onRemove?.();
  emit('remove');
};
</script>
