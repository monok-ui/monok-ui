import {
  computed,
  defineComponent,
  h,
  inject,
  onBeforeUnmount,
  onMounted,
  provide,
  ref,
  type ComputedRef,
  type InjectionKey,
  type PropType,
} from 'vue';
import type { ColorMode } from '@monok-ui/tokens';
import type { SolidPresetName } from '@monok-ui/design-sculpted-solid/rn';

export interface VueDesignScope {
  design: string;
  preset: string;
  mode: ColorMode;
}

export const DESIGN_SCOPE_KEY: InjectionKey<ComputedRef<VueDesignScope>> =
  Symbol('monok-design-scope');

/** Theme of the nearest provider, or `null` when there is none above. */
export function useDesignScope(): ComputedRef<VueDesignScope> | null {
  return inject(DESIGN_SCOPE_KEY, null);
}

/**
 * Applies a Design Pack, preset and color mode to everything inside it, including popups.
 *
 * @slot default - The part of the app that uses this theme.
 */
export const MonokProvider = defineComponent({
  name: 'MonokProvider',
  props: {
    /** Design Pack id. */
    design: { type: String, default: 'solid' },
    /** Color theme inside the Design Pack. */
    preset: { type: String as PropType<SolidPresetName | (string & {})>, default: 'crisp' },
    /** `system` follows the operating system setting. */
    mode: { type: String as PropType<ColorMode | 'system'>, default: 'light' },
  },
  setup(props, { slots }) {
    const systemMode = ref<ColorMode>('light');
    let query: MediaQueryList | undefined;
    const readMode = () => {
      systemMode.value = query?.matches ? 'dark' : 'light';
    };
    onMounted(() => {
      query = window.matchMedia?.('(prefers-color-scheme: dark)');
      readMode();
      query?.addEventListener('change', readMode);
    });
    onBeforeUnmount(() => query?.removeEventListener('change', readMode));

    const scope = computed<VueDesignScope>(() => ({
      design: props.design,
      preset: props.preset,
      mode: props.mode === 'system' ? systemMode.value : props.mode,
    }));
    provide(DESIGN_SCOPE_KEY, scope);

    return () =>
      h(
        'div',
        {
          'data-mk-design': scope.value.design,
          'data-mk-preset': scope.value.preset,
          'data-mk-mode': scope.value.mode,
        },
        slots.default?.()
      );
  },
});
