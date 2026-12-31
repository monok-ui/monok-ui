import { computed, defineComponent, inject, provide, toValue, type InjectionKey, type MaybeRefOrGetter, type PropType } from 'vue';
import { createTranslator, type MonokMessages, type MonokTranslator } from '@monok-ui/core';

const DEFAULT_TRANSLATOR = createTranslator('en-US');

export const MONOK_I18N_KEY: InjectionKey<MaybeRefOrGetter<MonokTranslator>> = Symbol('monok-i18n');

/** Supplies built-in text to every component below the calling one. */
export function provideMonokI18n(
  locale = 'en-US',
  overrides?: Partial<MonokMessages>
): MonokTranslator {
  const translator = createTranslator(locale, overrides);
  provide(MONOK_I18N_KEY, translator);
  return translator;
}

/** Reads the translator once. Use `useMessages` inside components so a language change shows up. */
export function useMonokI18n(): MonokTranslator {
  return toValue(inject(MONOK_I18N_KEY, DEFAULT_TRANSLATOR));
}

/** Reads the translator on every call, so a language change shows up. */
export function useTranslator(): () => MonokTranslator {
  const source = inject(MONOK_I18N_KEY, DEFAULT_TRANSLATOR);
  return () => toValue(source);
}

export function useMessages(): () => MonokMessages {
  const translator = useTranslator();
  return () => translator().messages;
}

/**
 * Supplies the built-in text (placeholders, close buttons) in the reader's language.
 *
 * @slot default - The part of the app that uses this language.
 */
export const MonokI18nProvider = defineComponent({
  name: 'MonokI18nProvider',
  props: {
    /** BCP-47 locale. Built-in messages cover English, Simplified Chinese and Arabic. */
    locale: { type: String, default: 'en-US' },
    /** Overrides for individual built-in messages. */
    messages: { type: Object as PropType<Partial<MonokMessages>>, default: undefined },
  },
  setup(props, { slots }) {
    provide(
      MONOK_I18N_KEY,
      computed(() => createTranslator(props.locale, props.messages))
    );
    return () => slots.default?.();
  },
});
