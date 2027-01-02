import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const clientTarget = () => document.body;
const serverTarget = () => null;

// The first render during hydration must create no portal, same as the server. Pure client mounts can use body directly.
export function usePortalTarget() {
    return useSyncExternalStore<HTMLElement | null>(subscribe, clientTarget, serverTarget);
}
