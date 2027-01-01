import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { Machine } from '@monok-ui/core';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' || typeof globalThis !== 'undefined' ? useLayoutEffect : useEffect;

/**
 * React Native concurrent- & StrictMode-safe machine hook:
 * - Zero 1-frame controlled lag via pure `deriveSnapshot(props)`
 * - Uses `replaceProps` so removed props clear properly
 * - Cleanly revives on StrictMode double-mount while preserving opSeq invalidation
 */
export function useRnMachine<TSnapshot, TEvent, TProps>(
  create: (props: TProps) => Machine<TSnapshot, TEvent, TProps>,
  props: TProps
): [TSnapshot, (event: TEvent) => void] {
  const ref = useRef<Machine<TSnapshot, TEvent, TProps> | null>(null);
  if (!ref.current) ref.current = create(props);
  const machine = ref.current;
  const latestPropsRef = useRef(props);
  latestPropsRef.current = props;

  useIsomorphicLayoutEffect(() => {
    if (machine.isDestroyed()) {
      machine.revive(latestPropsRef.current);
    } else {
      machine.replaceProps(props);
    }
  });

  useEffect(() => {
    if (machine.isDestroyed()) {
      machine.revive(latestPropsRef.current);
    }
    return () => machine.destroy();
  }, [machine]);

  const subscribe = useCallback((cb: () => void) => machine.subscribe(cb), [machine]);

  useSyncExternalStore(
    subscribe,
    () => machine.getSnapshot(),
    () => machine.getSnapshot()
  );

  const derivedSnapshot = machine.deriveSnapshot(props);
  return [derivedSnapshot, machine.send];
}
