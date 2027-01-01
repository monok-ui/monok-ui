'use client';

import * as React from 'react';
import { onFormReset } from '@monok-ui/dom';

export { joinIds } from '@monok-ui/dom';

type AnyProps = Record<string, unknown>;
type Handler = (event: { defaultPrevented?: boolean }) => void;

function assignRef<T>(ref: React.Ref<T> | undefined, node: T | null): void {
  if (typeof ref === 'function') ref(node);
  else if (ref) (ref as { current: T | null }).current = node;
}

export function useMergedRef<T>(
  a: React.Ref<T> | undefined,
  b: React.Ref<T> | undefined
): React.RefCallback<T> {
  return React.useCallback(
    (node: T | null) => {
      assignRef(a, node);
      assignRef(b, node);
    },
    [a, b]
  );
}

/** Runs the caller's handler first; the component's own handler is skipped after `preventDefault()`. */
export function chain<E extends { defaultPrevented?: boolean }>(
  user: ((event: E) => void) | undefined,
  own: ((event: E) => void) | undefined
): (event: E) => void {
  return (event) => {
    user?.(event);
    if (!event.defaultPrevented) own?.(event);
  };
}

/** Merges caller props over a component's own part props, chaining every event handler. */
export function mergePartProps(own: AnyProps, user: AnyProps): AnyProps {
  const merged: AnyProps = { ...own };
  for (const [key, value] of Object.entries(user)) {
    if (value === undefined) continue;
    const ownValue = own[key];
    merged[key] =
      /^on[A-Z]/.test(key) && typeof value === 'function' && typeof ownValue === 'function'
        ? chain(value as Handler, ownValue as Handler)
        : value;
  }
  return merged;
}

/** Whether an optional label, description or error has something to show. */
export function isShown(node: React.ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== '';
}

/** Restores a component's default value when the form around it is reset. */
export function useFormReset(ref: React.RefObject<HTMLElement | null>, onReset: () => void): void {
  const latest = React.useRef(onReset);
  React.useEffect(() => {
    latest.current = onReset;
  });
  React.useEffect(() => onFormReset(ref.current, () => latest.current()), [ref]);
}

/** A layout effect that does not warn while rendering on a server. */
export const useIsomorphicLayoutEffect =
  typeof document !== 'undefined' ? React.useLayoutEffect : React.useEffect;
