import { createContext, useContext } from 'react';

export interface SwipeListCoordinator {
  claim: (id: string, close: () => void) => void;
  release: (id: string) => void;
}

export const SwipeListContext = createContext<SwipeListCoordinator | null>(null);

export function useSwipeListCoordinator(): SwipeListCoordinator | null {
  return useContext(SwipeListContext);
}
