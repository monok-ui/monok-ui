import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { Machine } from '@monok-ui/core';
import type { ColorMode, DesignPackModeTokens } from '@monok-ui/tokens';
import { resolveSolidTokens, type SolidPresetName } from '@monok-ui/styles/rn';
import {
  defaultMotionDriver,
  getRnPrimitives,
  type HapticsDriver,
  type MotionDriver,
} from './runtime.js';

interface PortalEntry {
  id: string;
  node: ReactNode;
}

export interface MonokNativeContextValue {
  hasProvider: boolean;
  design: string;
  preset: SolidPresetName;
  mode: ColorMode;
  tokens: DesignPackModeTokens;
  haptics?: HapticsDriver;
  motion: MotionDriver;
  hasActiveSheet: boolean;
  mountPortal: (id: string, node: ReactNode) => void;
  unmountPortal: (id: string) => void;
  setSheetActive: (id: string, active: boolean) => void;
}

const MonokNativeContext = createContext<MonokNativeContextValue | null>(null);

export interface MonokNativeProviderProps {
  design?: string;
  preset?: SolidPresetName;
  mode?: ColorMode;
  haptics?: HapticsDriver;
  motion?: MotionDriver;
  children?: ReactNode;
}

/**
 * Root provider for React Native:
 * - Supplies compact Sculpted Solid Design Pack tokens (zero 6x layout duplication)
 * - Hosts a built-in `<PortalHost>` so Sheets/Dialogs avoid RN `<Modal>` freeze bugs
 * - Tracks `hasActiveSheet` for the iOS scale-behind (`0.925`) root surface effect
 */
export function MonokNativeProvider({
  design = 'solid',
  preset = 'crisp',
  mode = 'light',
  haptics,
  motion = defaultMotionDriver,
  children,
}: MonokNativeProviderProps) {
  const { View } = getRnPrimitives();
  const [portals, setPortals] = useState<PortalEntry[]>([]);
  const [activeSheets, setActiveSheets] = useState<Set<string>>(() => new Set());

  const mountPortal = useCallback((id: string, node: ReactNode) => {
    setPortals((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      if (idx >= 0) {
        const next = prev.slice();
        next[idx] = { id, node };
        return next;
      }
      return [...prev, { id, node }];
    });
  }, []);

  const unmountPortal = useCallback((id: string) => {
    setPortals((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const setSheetActive = useCallback((id: string, active: boolean) => {
    setActiveSheets((prev) => {
      const has = prev.has(id);
      if (has === active) return prev;
      const next = new Set(prev);
      if (active) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const tokens = useMemo(() => resolveSolidTokens(preset, mode), [preset, mode]);
  const hasActiveSheet = activeSheets.size > 0;

  const value = useMemo<MonokNativeContextValue>(
    () => ({
      hasProvider: true,
      design,
      preset,
      mode,
      tokens,
      haptics,
      motion,
      hasActiveSheet,
      mountPortal,
      unmountPortal,
      setSheetActive,
    }),
    [design, preset, mode, tokens, haptics, motion, hasActiveSheet, mountPortal, unmountPortal, setSheetActive]
  );

  const rootSurfaceStyle = hasActiveSheet
    ? {
        flex: 1,
        backgroundColor: tokens.colors.canvas,
        transform: [{ scale: 0.925 }, { translateY: 8 }],
        borderRadius: 20,
        overflow: 'hidden',
      }
    : {
        flex: 1,
        backgroundColor: tokens.colors.canvas,
      };

  return (
    <MonokNativeContext.Provider value={value}>
      <View
        data-monok-rn-root="true"
        data-mk-design={design}
        data-sheet-active={hasActiveSheet ? 'true' : 'false'}
        style={{ flex: 1, backgroundColor: '#000000' }}
      >
        <View data-monok-rn-surface="true" style={rootSurfaceStyle}>
          {children}
        </View>
        <View
          data-monok-portal-host="true"
          pointerEvents="box-none"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        >
          {portals.map((entry) => (
            <React.Fragment key={entry.id}>{entry.node}</React.Fragment>
          ))}
        </View>
      </View>
    </MonokNativeContext.Provider>
  );
}

let warnedMissingProvider = false;

export function resetMissingProviderWarningForTests(): void {
  warnedMissingProvider = false;
}

export function useMonokNative(): MonokNativeContextValue {
  const ctx = useContext(MonokNativeContext);
  if (!ctx) {
    const tokens = resolveSolidTokens('crisp', 'light');
    return {
      hasProvider: false,
      design: 'solid',
      preset: 'crisp',
      mode: 'light',
      tokens,
      motion: defaultMotionDriver,
      hasActiveSheet: false,
      mountPortal: () => {
        if (!warnedMissingProvider) {
          warnedMissingProvider = true;
          console.warn(
            '[Monok UI RN] <Sheet> rendered without an ancestor <MonokNativeProvider>. Wrap your app root in <MonokNativeProvider> so portal overlays can mount.'
          );
        }
      },
      unmountPortal: () => {},
      setSheetActive: () => {},
    };
  }
  return ctx;
}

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
