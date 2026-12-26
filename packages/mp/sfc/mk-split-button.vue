<template>
  <view
    :class="rootClass"
    role="group"
    :aria-label="label"
    data-scope="split-button"
    :data-state="snapshot.open ? 'open' : 'closed'"
    :data-disabled="String(snapshot.disabled)"
  >
    <view :class="`mk-${designId}-split-button__control`">
      <view
        :class="`mk-${designId}-split-button__primary`"
        role="button"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handlePrimary"
      >
        <text>{{ label }}</text>
      </view>

      <view
        :class="`mk-${designId}-split-button__toggle`"
        role="button"
        aria-haspopup="menu"
        :aria-expanded="String(snapshot.open)"
        :aria-label="toggleAriaLabel"
        :aria-disabled="snapshot.disabled ? 'true' : undefined"
        :hover-class="snapshot.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleToggle"
      >
        <text>{{ snapshot.open ? '▴' : '▾' }}</text>
      </view>
    </view>

    <view
      v-if="snapshot.open"
      :class="`mk-${designId}-split-button__menu`"
      role="menu"
    >
      <view
        v-for="entry in items"
        :key="entry.id"
        :class="[
          `mk-${designId}-split-button__menu-item`,
          entry.disabled ? 'mk-disabled' : '',
        ]"
        role="menuitem"
        :aria-disabled="entry.disabled ? 'true' : undefined"
        :hover-class="entry.disabled ? '' : 'mk-pressed'"
        :hover-start-time="0"
        :hover-stay-time="90"
        @tap.stop="handleSelect(entry)"
      >
        <text>{{ entry.label }}</text>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import {
  createMpSplitButtonModel,
  type MpSplitButtonSnapshot,
} from '@monok-ui/mp/split-button';

export interface MkSplitButtonOption {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface MkSplitButtonProps {
  /** Zero-DOM split-button SFC template for uni-app easycom. */
  designId?: string;
  label: string;
  toggleAriaLabel?: string;
  items?: MkSplitButtonOption[];
  defaultOpen?: boolean;
  disabled?: boolean;
}

const props = withDefaults(defineProps<MkSplitButtonProps>(), {
  designId: 'solid',
  toggleAriaLabel: 'More actions',
  items: () => [],
  defaultOpen: false,
  disabled: false,
});

const emit = defineEmits<{
  (e: 'primary-action'): void;
  (e: 'open-change', open: boolean): void;
  (e: 'select', itemId: string): void;
}>();

const model = createMpSplitButtonModel({
  defaultOpen: props.defaultOpen,
  disabled: props.disabled,
  onPrimaryAction: () => emit('primary-action'),
  onOpenChange: (open) => emit('open-change', open),
});

const snapshot = ref<MpSplitButtonSnapshot>(model.getSnapshot());
const unsubscribe = model.subscribe((next) => {
  snapshot.value = next;
});

watch(
  () => props.disabled,
  (next) => {
    model.setDisabled(Boolean(next));
  }
);

onBeforeUnmount(() => {
  unsubscribe();
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-split-button__root`,
    snapshot.value.open ? 'mk-open' : '',
    snapshot.value.disabled ? 'mk-disabled' : '',
  ]
    .filter(Boolean)
    .join(' ')
);

function handlePrimary() {
  if (snapshot.value.disabled) return;
  model.triggerPrimary();
}

function handleToggle() {
  if (snapshot.value.disabled) return;
  model.toggleMenu();
}

function handleSelect(entry: MkSplitButtonOption) {
  if (snapshot.value.disabled || entry.disabled) return;
  model.closeMenu();
  emit('select', entry.id);
}
</script>
