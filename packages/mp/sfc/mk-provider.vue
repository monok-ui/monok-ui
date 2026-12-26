<template>
  <view :class="theme.classes"><slot /></view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { createTranslator, type MonokMessages } from '@monok-ui/core/i18n';
import { provideTheme, themeClasses } from './internal/shared';

/** Applies a preset, color mode and language to everything inside it, including popups. */
export interface MkProviderProps {
  /** Color theme. */
  preset?: 'crisp' | 'matte' | 'warm';
  mode?: 'light' | 'dark';
  /** BCP-47 locale for built-in text. English, Simplified Chinese and Arabic are included. */
  locale?: string;
  /** Overrides for individual built-in messages. */
  messages?: Partial<MonokMessages>;
}

const props = withDefaults(defineProps<MkProviderProps>(), {
  preset: 'crisp',
  mode: 'light',
  locale: 'en-US',
  messages: undefined,
});

const theme = computed(() => ({
  classes: themeClasses(props.preset, props.mode),
  messages: createTranslator(props.locale, props.messages).messages,
}));
provideTheme(theme);
</script>
