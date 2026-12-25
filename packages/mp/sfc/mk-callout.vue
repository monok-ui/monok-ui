<template>
  <view
    v-if="visible"
    :class="rootClass"
    :role="semantics.role"
    :aria-live="semantics.ariaLive"
    data-scope="callout"
    :data-tone="semantics.tone"
  >
    <view v-if="$slots.icon || icon" :class="`mk-${designId}-callout__icon`">
      <slot name="icon">
        <text>{{ icon }}</text>
      </slot>
    </view>

    <view :class="`mk-${designId}-callout__content`">
      <text v-if="title" :class="`mk-${designId}-callout__title`">{{ title }}</text>
      <view :class="`mk-${designId}-callout__body`">
        <slot>
          <text v-if="message">{{ message }}</text>
        </slot>
      </view>
    </view>

    <view
      v-if="closable"
      :class="`mk-${designId}-callout__close`"
      role="button"
      aria-label="Dismiss callout"
      :hover-class="'mk-pressed'"
      :hover-start-time="0"
      :hover-stay-time="90"
      @tap.stop="handleClose"
    >
      <text>×</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { getMpCalloutSemantics, type MpCalloutTone } from '@monok-ui/mp/callout';

export interface MkCalloutProps {
  /** Zero-DOM semantic Callout banner SFC template for uni-app easycom. */
  designId?: string;
  tone?: MpCalloutTone;
  title?: string;
  message?: string;
  icon?: string;
  closable?: boolean;
}

const props = withDefaults(defineProps<MkCalloutProps>(), {
  designId: 'solid',
  tone: 'info',
  title: '',
  message: '',
  icon: '',
  closable: false,
});

const emit = defineEmits<{
  (e: 'close', tone: MpCalloutTone): void;
}>();

const visible = ref(true);

const semantics = computed(() => getMpCalloutSemantics(props.tone));

const rootClass = computed(() =>
  [`mk-${props.designId}-callout__root`, `mk-tone-${semantics.value.tone}`].join(' ')
);

function handleClose() {
  visible.value = false;
  emit('close', semantics.value.tone);
}
</script>
