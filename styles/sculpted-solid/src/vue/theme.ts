import {
  computed,
  defineComponent,
  inject,
  provide,
  type ComputedRef,
  type InjectionKey,
  type PropType,
} from 'vue';
import { toVueProps, type DomPartProps } from '@monok-ui/dom';
import { createStyleTranslator, DEFAULT_MESSAGES, type Messages, type Translator } from '../shared/messages.js';
import type { ColorMode, PresetName } from './types.js';

export type { ColorMode, PresetName, Messages, Translator };
export { DEFAULT_MESSAGES };

export interface ThemeContextValue extends Translator {
  mode?: ColorMode;
  preset?: string;
}

const DEFAULT_TRANSLATOR = createStyleTranslator();
const DEFAULT_THEME: ThemeContextValue = {
  locale: 'en-US',
  direction: 'ltr',
  messages: { ...DEFAULT_MESSAGES },
  t: DEFAULT_TRANSLATOR.t,
};

export const THEME_KEY: InjectionKey<ComputedRef<ThemeContextValue>> = Symbol('monok-solid-theme');

export function useTheme(): ComputedRef<ThemeContextValue> {
  return inject(THEME_KEY, computed(() => DEFAULT_THEME));
}

export function useMessages(): () => Messages {
  const theme = useTheme();
  return () => theme.value.messages;
}

export function useTranslator(): () => Translator {
  const theme = useTheme();
  return () => theme.value;
}

/**
 * Optional theme provider. Components work without it, following `prefers-color-scheme`.
 *
 * @slot default - The part of the app it applies to.
 */
export const Theme = defineComponent({
  name: 'Theme',
  props: {
    /** Force `light` or `dark`. Omit to follow `prefers-color-scheme`. */
    mode: { type: String as PropType<ColorMode | 'system'>, default: undefined },
    /** Preset name inside Sculpted Solid. Omit to use the default preset. */
    preset: { type: String as PropType<PresetName>, default: undefined },
    /** Overrides for built-in English UI text. */
    messages: { type: Object as PropType<Partial<Messages>>, default: undefined },
  },
  setup(props, { slots }) {
    const parent = useTheme();
    const value = computed<ThemeContextValue>(() => {
      const resolvedMode = props.mode === 'system' ? undefined : (props.mode ?? parent.value.mode);
      const resolvedPreset = props.preset ?? parent.value.preset;
      const merged = props.messages ? { ...parent.value.messages, ...props.messages } : parent.value.messages;
      const translator = createStyleTranslator(merged);
      return {
        mode: resolvedMode,
        preset: resolvedPreset,
        locale: 'en-US',
        direction: 'ltr',
        messages: translator.messages,
        t: translator.t,
      };
    });
    provide(THEME_KEY, value);
    return () => slots.default?.();
  },
});

export function partClass(scope: string, part?: string): string {
  if (!part || part === 'root') return 'mk-solid-' + scope;
  return 'mk-solid-' + scope + '-' + part;
}

export function toPartProps(
  part: DomPartProps,
  theme?: ThemeContextValue,
  forceRoot = false
): Record<string, unknown> {
  const base = toVueProps(part);
  const scope = part.attrs['data-scope'];
  const partName = part.attrs['data-part'];
  const scopeStr = typeof scope === 'string' ? scope : undefined;
  const partStr = typeof partName === 'string' ? partName : undefined;
  const isRoot = forceRoot || (theme !== undefined && (partStr === 'root' || partStr === 'trigger'));
  const classes: string[] = [];
  if (isRoot) classes.push('mk-solid');
  if (scopeStr) classes.push(partClass(scopeStr, partStr));
  if (typeof base.class === 'string' && base.class) classes.push(base.class);
  if (classes.length > 0) base.class = classes.join(' ');
  if (isRoot && theme) {
    if (theme.mode) base['data-mode'] = theme.mode;
    if (theme.preset) base['data-preset'] = theme.preset;
  }
  return base;
}

export function rootAttrs(
  scope: string,
  theme: ThemeContextValue,
  part = 'root'
): Record<string, unknown> {
  return {
    'data-scope': scope,
    'data-part': part,
    class: 'mk-solid ' + partClass(scope, part),
    'data-mode': theme.mode,
    'data-preset': theme.preset,
  };
}
