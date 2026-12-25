import { onScopeDispose, shallowRef, watchEffect, type ShallowRef } from 'vue';
import type { Machine } from '@monok-ui/core';

/**
 * Vue 3 composable bridge to any zero-DOM `@monok-ui/core` machine.
 * Uses `replaceProps` so omitted/removed props clear cleanly.
 */
export function useMachine<TSnapshot, TEvent, TProps>(
  create: (props: TProps) => Machine<TSnapshot, TEvent, TProps>,
  getProps: () => TProps
): {
  snapshot: ShallowRef<TSnapshot>;
  send: (event: TEvent) => void;
  machine: Machine<TSnapshot, TEvent, TProps>;
} {
  const machine = create(getProps());
  const snapshot = shallowRef<TSnapshot>(machine.getSnapshot());

  const unsubscribe = machine.subscribe((next) => {
    snapshot.value = next;
  });

  watchEffect(() => {
    machine.replaceProps(getProps());
  });

  onScopeDispose(() => {
    unsubscribe();
    machine.destroy();
  });

  return { snapshot, send: machine.send, machine };
}
