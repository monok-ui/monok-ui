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
  /** Runs with the next selected state on tap. Also as `@selected-change`. */
  onSelectedChange?: (selected: boolean) => void;
  /** Runs when the remove button is tapped, and shows that button. Also as `@remove`. */
  onRemove?: () => void;
  /** Disables toggling and removing the chip. */
  disabled?: boolean;
}

/**
 * @slot icon - Icon before the label.
 * @slot default - Content in place of `label`. The remove button still takes its name from `label`.
 */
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
  /** The chip was tapped. Passes the next state. Fires only with `interactive` or `onSelectedChange`. */
  (e: 'update:selected', selected: boolean): void;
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
};

const onRemoveClick = () => {
  if (!isRemovable.value || props.disabled) return;
  props.onRemove?.();
};
</script>
