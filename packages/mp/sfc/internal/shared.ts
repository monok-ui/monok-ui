import { computed, inject, onScopeDispose, provide, shallowRef, watchEffect, type ComputedRef, type InjectionKey } from 'vue';
import type { Machine } from '@monok-ui/core/kernel';
import { createTranslator, type MonokMessages } from '@monok-ui/core/i18n';

/** Connects a shared state machine to a mini-program component. */
export function useMachine<TSnapshot, TEvent, TProps>(
  create: (props: TProps) => Machine<TSnapshot, TEvent, TProps>,
  getProps: () => TProps
) {
  const machine = create(getProps());
  const snapshot = shallowRef<TSnapshot>(machine.getSnapshot());
  const stop = machine.subscribe((next) => {
    snapshot.value = next;
  });
  watchEffect(() => machine.replaceProps(getProps()));
  onScopeDispose(() => {
    stop();
    machine.destroy();
  });
  return { snapshot, send: machine.send };
}

/**
 * Class names of a part. State is a class because isolated components cannot be styled through
 * attributes or ancestors.
 */
function partClasses(
  design: string,
  scope: string,
  name: string,
  state: Record<string, string | boolean | undefined> = {}
): string {
  const classes = [`mk-${design}-${scope}__${name}`, `mk-${design}-part__${name}`];
  for (const [key, value] of Object.entries(state)) {
    if (value === true) classes.push(`mk-${key}`);
    else if (value) classes.push(`mk-${key}-${value}`);
  }
  return classes.join(' ');
}

export interface MpTheme {
  design: string;
  classes: string;
  /** BCP-47 language of dates and numbers. */
  locale: string;
  messages: MonokMessages;
}

const THEME_KEY: InjectionKey<ComputedRef<MpTheme>> = Symbol('monok-mp-theme');

export function themeClasses(design: string, preset: string, mode: string): string {
  return `mk-design-${design} mk-design-${design}--${preset} mk-mode-${mode}`;
}

export function provideTheme(theme: ComputedRef<MpTheme>): void {
  provide(THEME_KEY, theme);
}

const DEFAULT_THEME = computed<MpTheme>(() => ({
  design: 'solid',
  classes: themeClasses('solid', 'crisp', 'light'),
  locale: 'en-US',
  messages: createTranslator('en-US').messages,
}));

/** Theme and built-in text of the nearest `mk-provider`. */
export function useTheme(): ComputedRef<MpTheme> {
  return inject(THEME_KEY, DEFAULT_THEME);
}

/** Class names of the parts of a component, in the design of the nearest `mk-provider`. */
export function usePart() {
  const theme = useTheme();
  return (scope: string, name: string, state?: Record<string, string | boolean | undefined>) =>
    partClasses(theme.value.design, scope, name, state);
}
