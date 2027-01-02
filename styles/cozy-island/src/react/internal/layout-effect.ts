import { useEffect, useLayoutEffect, type DependencyList, type EffectCallback } from 'react';

/**
 * Falls back to `useEffect` during server-side rendering.
 *
 * Running `useLayoutEffect` on the server makes React print a “useLayoutEffect does nothing on the server”
 * warning and warn about the first frame not matching the expected UI — every component using a layout effect hits this under SSR frameworks like Next.js.
 * On the client it still uses `useLayoutEffect`: measuring before paint eliminates flicker from painting the first frame with placeholder dimensions.
 *
 * Decided at call time rather than module load time: the same build is evaluated separately on server and client, and both pick the right implementation.
 */
export function useIsomorphicLayoutEffect(effect: EffectCallback, deps?: DependencyList): void {
    const useHook = typeof window === 'undefined' ? useEffect : useLayoutEffect;
    useHook(effect, deps);
}
