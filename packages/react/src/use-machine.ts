'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import type { Machine } from '@monok-ui/core';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' && typeof document !== 'undefined'
    ? useLayoutEffect
    : useEffect;

/**
 * React 18/19 concurrent- & StrictMode-safe bridge to any zero-DOM `@monok-ui/core` machine.
 * - Derives controlled snapshots synchronously during render (zero 1-frame lag, zero render mutation).
 * - Uses `replaceProps` so omitted/removed props clear cleanly.
 * - Revives cleanly on React StrictMode mount -> unmount -> remount while keeping pre-unmount async opSeq invalid.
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
    return () => {
      machine.destroy();
    };
  }, [machine]);

  const subscribe = useCallback(
    (cb: () => void) => machine.subscribe(cb),
    [machine]
  );

  useSyncExternalStore(
    subscribe,
    () => machine.getSnapshot(),
    () => machine.getSnapshot()
  );

  const derivedSnapshot = machine.deriveSnapshot(props);

  return [derivedSnapshot, machine.send, machine];
}
