<template>
  <view :class="rootClass">
    <view
      :class="`mk-${designId}-collapse-item__header`"
      role="button"
      :aria-expanded="String(isOpen)"
      :aria-disabled="String(disabled)"
      :hover-class="!disabled ? 'mk-pressed' : 'none'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap="handleToggle"
    >
      <slot name="header">
        <view :class="`mk-${designId}-collapse-item__headings`">
          <text v-if="title" :class="`mk-${designId}-collapse-item__title`">{{ title }}</text>
          <text v-if="description" :class="`mk-${designId}-collapse-item__description`">{{ description }}</text>
        </view>
      </slot>

      <view :class="`mk-${designId}-collapse-item__extra`">
        <slot name="extra" />
        <text :class="`mk-${designId}-collapse-item__indicator`" aria-hidden="true">
          {{ isOpen ? '⌃' : '⌄' }}
        </text>
      </view>
    </view>

    <view v-if="isOpen" :class="`mk-${designId}-collapse-item__content`" role="region">
      <slot />
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

export interface MkCollapseItemProps {
  /** Expandable accordion item SFC template for uni-app easycom. */
  designId?: string;
  title?: string;
  description?: string;
  value?: string;
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  bordered?: boolean;
}

const props = withDefaults(defineProps<MkCollapseItemProps>(), {
  designId: 'solid',
  title: '',
  description: '',
  value: '',
  open: undefined,
  defaultOpen: false,
  disabled: false,
  bordered: true,
});

const emit = defineEmits<{
  (e: 'update:open', open: boolean): void;
  (e: 'toggle', payload: { value: string; open: boolean }): void;
}>();

const internalOpen = ref(props.defaultOpen);
const isOpen = computed(() => (props.open !== undefined ? props.open : internalOpen.value));

const rootClass = computed(() =>
  [
    `mk-${props.designId}-collapse-item__root`,
    isOpen.value ? 'mk-state-open' : 'mk-state-closed',
    props.bordered ? 'mk-collapse-bordered' : '',
    props.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handleToggle() {
  if (props.disabled) return;
  const next = !isOpen.value;
  if (props.open === undefined) {
    internalOpen.value = next;
  }
  emit('update:open', next);
  emit('toggle', { value: props.value, open: next });
}
</script>
