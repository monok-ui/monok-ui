<template>
  <view :class="theme.classes"><slot /></view>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { createTranslator, type MonokMessages } from '@monok-ui/core/i18n';
import { provideTheme, themeClasses } from './internal/shared';

/** Applies a preset, color mode and language to everything inside it, including popups. */
export interface MkProviderProps {
  /** Design Pack. Import its stylesheet too: `solid` or `glass`. */
  design?: 'solid' | 'glass';
  /** Color theme. `crisp`, `matte` and `warm` in solid, `frost` and `obsidian` in glass. */
  preset?: 'crisp' | 'matte' | 'warm' | 'frost' | 'obsidian';
  /** Light or dark colors. Does not follow the system setting by itself. */
  mode?: 'light' | 'dark';
  /** BCP-47 locale for built-in text. English, Simplified Chinese and Arabic are included. */
  locale?: string;
  /** Overrides for individual built-in messages. */
  messages?: Partial<MonokMessages>;
}

/** @slot default - Content that takes the design, colors and language, such as a whole page. */
const props = withDefaults(defineProps<MkProviderProps>(), {
  design: 'solid',
  preset: undefined,
  mode: 'light',
  locale: 'en-US',
  messages: undefined,
});

const theme = computed(() => ({
  design: props.design,
  classes: themeClasses(props.design, props.preset ?? (props.design === 'glass' ? 'frost' : 'crisp'), props.mode),
  locale: props.locale,
  messages: createTranslator(props.locale, props.messages).messages,
}));
provideTheme(theme);
</script>
