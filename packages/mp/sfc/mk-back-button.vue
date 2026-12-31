<template>
  <view
    :class="part('navigation-bar', 'back', { 'icon-only': isIconOnly })"
    hover-class="mk-pressed"
    :hover-start-time="0"
    :hover-stay-time="90"
    role="button"
    :aria-label="isIconOnly ? resolvedLabel : undefined"
    @tap="onPress"
  >
    <view :class="part('navigation-bar', 'back-chevron')" aria-hidden="true" />
    <text v-if="!isIconOnly">{{ resolvedLabel }}</text>
  </view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { usePart, useTheme } from './internal/shared';

const part = usePart();
const theme = useTheme();

export interface MkBackButtonProps {
  /** Name of the page before this one. */
  label?: string;
  /** Shows only the arrow. */
  iconOnly?: boolean;
  /** Route path of the previous page. */
  href?: string;
}

const props = withDefaults(defineProps<MkBackButtonProps>(), {
  label: undefined,
  iconOnly: undefined,
  href: undefined,
});

const emit = defineEmits<{
  /** The button was tapped. It does not navigate by itself, so call `uni.navigateBack()` here. */
  (e: 'press'): void
}>();

const resolvedLabel = computed(() => props.label ?? theme.value.messages.back);
const isIconOnly = computed(() => props.iconOnly ?? props.label === undefined);

const onPress = () => emit('press');
</script>
