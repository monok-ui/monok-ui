<template>
  <view
    :class="rootClass"
    role="separator"
    :aria-orientation="orientation"
  >
    <template v-if="orientation === 'horizontal' && (label || $slots.default)">
      <view :class="`mk-${designId}-divider__line`" aria-hidden="true" />
      <view :class="`mk-${designId}-divider__content`">
        <slot>
          <text :class="`mk-${designId}-divider__label`">{{ label }}</text>
        </slot>
      </view>
      <view :class="`mk-${designId}-divider__line`" aria-hidden="true" />
    </template>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type MkDividerOrientation = 'horizontal' | 'vertical';
export type MkDividerAlign = 'start' | 'center' | 'end';

export interface MkDividerProps {
  /** Hairline/dashed divider SFC template for uni-app easycom. */
  designId?: string;
  orientation?: MkDividerOrientation;
  label?: string;
  dashed?: boolean;
  hairline?: boolean;
  align?: MkDividerAlign;
}

const props = withDefaults(defineProps<MkDividerProps>(), {
  designId: 'solid',
  orientation: 'horizontal',
  label: '',
  dashed: false,
  hairline: true,
  align: 'center',
});

const rootClass = computed(() =>
  [
    `mk-${props.designId}-divider__root`,
    `mk-orientation-${props.orientation}`,
    `mk-align-${props.align}`,
    props.dashed ? 'mk-divider-dashed' : '',
    props.hairline ? 'mk-divider-hairline' : '',
  ]
    .filter(Boolean)
    .join(' ')
);
</script>
