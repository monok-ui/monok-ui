<template>
  <view
    class="mk-solid-button"
    hover-class="mk-solid-button--active"
    :hover-start-time="0"
    :hover-stay-time="70"
    @tap="onTap"
  >
    <slot />
  </view>
</template>

<script setup lang="ts">
const props = withDefaults(defineProps<{ disabled?: boolean }>(), { disabled: false });
const emit = defineEmits<{ (e: 'press'): void }>();
function onTap() {
  if (props.disabled) return;
  emit('press');
}
</script>

<style scoped>
.mk-solid-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 18px;
  border-radius: 9999px;
  color: #ffffff;
  background-color: #005fcc;
  font-size: 14px;
  font-weight: 600;
}
.mk-solid-button--active {
  opacity: 0.9;
  transform: scale(0.98);
}
</style>
