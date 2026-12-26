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
export function part(
  scope: string,
  name: string,
  state: Record<string, string | boolean | undefined> = {}
): string {
  const classes = [`mk-solid-${scope}__${name}`, `mk-solid-part__${name}`];
  for (const [key, value] of Object.entries(state)) {
    if (value === true) classes.push(`mk-${key}`);
    else if (value) classes.push(`mk-${key}-${value}`);
  }
  return classes.join(' ');
}

export interface MpTheme {
  classes: string;
  messages: MonokMessages;
}

const THEME_KEY: InjectionKey<ComputedRef<MpTheme>> = Symbol('monok-mp-theme');

export function themeClasses(preset: string, mode: string): string {
  return `mk-design-solid mk-design-solid--${preset} mk-mode-${mode}`;
}

export function provideTheme(theme: ComputedRef<MpTheme>): void {
  provide(THEME_KEY, theme);
}

const DEFAULT_THEME = computed<MpTheme>(() => ({
  classes: themeClasses('crisp', 'light'),
  messages: createTranslator('en-US').messages,
}));

/** Theme and built-in text of the nearest `mk-provider`. */
export function useTheme(): ComputedRef<MpTheme> {
  return inject(THEME_KEY, DEFAULT_THEME);
}
