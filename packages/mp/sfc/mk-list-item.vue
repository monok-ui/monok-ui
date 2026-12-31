<template>
  <view :class="part('list', 'item', { 'has-icon': Boolean($slots.icon) })" role="listitem">
    <view
      :class="rowClass"
      :hover-class="acts && !disabled ? 'mk-pressed' : 'none'"
      :hover-start-time="0"
      :hover-stay-time="90"
      :role="acts ? 'button' : undefined"
      :aria-disabled="acts && disabled ? true : undefined"
      :aria-current="selected ? 'true' : undefined"
      @tap="onTap"
    >
      <view v-if="$slots.icon" :class="part('list', 'icon')" aria-hidden="true">
        <slot name="icon" />
      </view>
      <view :class="part('list', 'text')">
        <view :class="part('list', 'title')">
          <slot name="title">{{ title }}</slot>
        </view>
        <view v-if="description || $slots.description" :class="part('list', 'description')">
          <slot name="description">{{ description }}</slot>
        </view>
      </view>
      <view v-if="value || $slots.value" :class="part('list', 'value')">
        <slot name="value">{{ value }}</slot>
      </view>
      <view v-if="showChevron" :class="part('list', 'chevron')" aria-hidden="true">
        <view :class="part('list', 'chevron-mark')" />
      </view>
    </view>
    <view v-if="$slots.action" :class="part('list', 'action')">
      <slot name="action" />
    </view>
    <slot />
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePart } from './internal/shared';

const part = usePart();

export interface MkListItemProps {
  /** Main text of the row. */
  title?: string;
  /** Smaller text under the title. */
  description?: string;
  /** Text at the end, such as the current choice. */
  value?: string;
  /** Route path the row leads to. */
  href?: string;
  /** Lets the row be pressed. It then emits `press`. */
  pressable?: boolean;
  /** Shows an arrow at the end. On by default for a row with `href`. */
  chevron?: boolean;
  /** Marks the current row. */
  selected?: boolean;
  /** Colors the title as a warning. */
  destructive?: boolean;
  /** Disables pressing the row. */
  disabled?: boolean;
}

/**
 * @slot icon - Icon or picture at the start.
 * @slot title - Main text in place of `title`.
 * @slot description - Smaller text in place of `description`.
 * @slot value - Text at the end, in place of `value`.
 * @slot action - A control at the end, such as a switch. A tap on it does not press the row.
 * @slot default - More content inside the list item, after the row and its action.
 */
const props = withDefaults(defineProps<MkListItemProps>(), {
  title: undefined,
  description: undefined,
  value: undefined,
  href: undefined,
  pressable: false,
  chevron: undefined,
  selected: false,
  destructive: false,
  disabled: false,
});

const emit = defineEmits<{
  /** The row was tapped. Fires with `pressable` or `href`. The row does not open `href`, so do that here. */
  (e: 'press'): void
}>();

const acts = computed(() => props.pressable || props.href !== undefined);
const showChevron = computed(() => props.chevron ?? props.href !== undefined);

const rowClass = computed(() =>
  part('list', 'row', {
    pressable: acts.value,
    selected: props.selected,
    destructive: props.destructive,
    disabled: props.disabled,
  })
);

const onTap = () => {
  if (!acts.value || props.disabled) return;
  emit('press');
};
</script>
