<template>
  <view
    :class="rootClass"
    role="toolbar"
    :aria-label="label || 'Toolbar'"
    :aria-orientation="orientation"
    :data-orientation="orientation"
    :data-toggle-mode="toggleMode"
  >
    <slot>
      <view
        v-for="item in items"
        :key="item.id"
        :class="itemClass(item)"
        role="button"
        :aria-disabled="String(Boolean(item.disabled))"
        :aria-pressed="toggleMode === 'none' ? undefined : String(isPressed(item.id))"
        :hover-class="item.disabled ? 'none' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap="handleItemTap(item)"
      >
        <text :class="`mk-${designId}-toolbar__label`">{{ item.label }}</text>
      </view>
    </slot>
  </view>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

export type MkToolbarOrientation = 'horizontal' | 'vertical';
export type MkToolbarToggleMode = 'none' | 'single' | 'multiple';

export interface MkToolbarItem {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface MkToolbarProps {
  /** Toolbar SFC template supporting action, single-toggle, and multi-toggle modes for uni-app easycom. */
  designId?: string;
  items?: MkToolbarItem[];
  label?: string;
  orientation?: MkToolbarOrientation;
  toggleMode?: MkToolbarToggleMode;
  modelValue?: string[];
}

const props = withDefaults(defineProps<MkToolbarProps>(), {
  designId: 'solid',
  items: () => [],
  label: '',
  orientation: 'horizontal',
  toggleMode: 'none',
  modelValue: () => [],
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string[]): void;
  (e: 'itempress', item: MkToolbarItem): void;
  (e: 'change', payload: { pressed: string[]; toggled: string }): void;
}>();

const localPressed = ref<string[]>([...props.modelValue]);

watch(
  () => props.modelValue,
  (next) => {
    localPressed.value = [...next];
  }
);

const rootClass = computed(() =>
  [
    `mk-${props.designId}-toolbar__root`,
    `mk-orientation-${props.orientation}`,
  ].join(' ')
);

function isPressed(id: string): boolean {
  return localPressed.value.includes(id);
}

function itemClass(item: MkToolbarItem): string {
  return [
    `mk-${props.designId}-toolbar__item`,
    isPressed(item.id) && props.toggleMode !== 'none' ? 'mk-state-on' : '',
    item.disabled ? 'mk-state-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ');
}

function handleItemTap(item: MkToolbarItem): void {
  if (item.disabled) return;
  emit('itempress', item);
  if (props.toggleMode === 'none') return;

  let next: string[];
  if (props.toggleMode === 'single') {
    next = isPressed(item.id) ? [] : [item.id];
  } else {
    next = isPressed(item.id)
      ? localPressed.value.filter((id) => id !== item.id)
      : [...localPressed.value, item.id];
  }

  localPressed.value = next;
  emit('update:modelValue', next);
  emit('change', { pressed: next, toggled: item.id });
}
</script>
