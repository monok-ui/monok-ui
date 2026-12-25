import { signal, type Signal } from '@angular/core';
import type { Machine } from '@monok-ui/core';

export interface MachineSignalBridge<TSnapshot, TEvent, TProps> {
  readonly snapshot: Signal<TSnapshot>;
  readonly send: (event: TEvent) => void;
  readonly replaceProps: (props: TProps) => void;
  readonly patchProps: (props: Partial<TProps>) => void;
  readonly destroy: () => void;
}

/**
 * Angular 17+ Signals bridge for any zero-DOM `@monok-ui/core` machine.
 * Pure Signal reactivity — zero Zone.js dependency required.
 */
export function createMachineSignal<TSnapshot, TEvent, TProps>(
  machine: Machine<TSnapshot, TEvent, TProps>
): MachineSignalBridge<TSnapshot, TEvent, TProps> {
  const sig = signal<TSnapshot>(machine.getSnapshot());
  const unsubscribe = machine.subscribe((next) => {
    sig.set(next);
  });

  return {
    snapshot: sig.asReadonly(),
    send: machine.send,
    replaceProps: machine.replaceProps,
    patchProps: machine.patchProps,
    destroy() {
      unsubscribe();
      machine.destroy();
    },
  };
}
