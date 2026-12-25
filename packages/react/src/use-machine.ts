import { useEffect, useRef, useSyncExternalStore } from 'react';
import type { Machine } from '@monok-ui/core';

/**
 * React 18/19 concurrent-safe bridge to any zero-DOM `@monok-ui/core` machine.
 */
export function useMachine<TSnapshot, TEvent, TProps>(
  create: (props: TProps) => Machine<TSnapshot, TEvent, TProps>,
  props: TProps
): [TSnapshot, (event: TEvent) => void, Machine<TSnapshot, TEvent, TProps>] {
  const ref = useRef<Machine<TSnapshot, TEvent, TProps> | null>(null);
  if (!ref.current) {
    ref.current = create(props);
  }
  const machine = ref.current;

  useEffect(() => {
    machine.syncProps(props as Partial<TProps>);
  });

  useEffect(() => {
    return () => {
      machine.destroy();
    };
  }, [machine]);

  const snapshot = useSyncExternalStore(
    (cb) => machine.subscribe(cb),
    () => machine.getSnapshot(),
    () => machine.getSnapshot()
  );

  return [snapshot, machine.send, machine];
}
