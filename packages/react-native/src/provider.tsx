import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { Machine } from '@monok-ui/core';
import type { ColorMode, ThemePresetName, ThemeTokens } from '@monok-ui/tokens';
import { resolveRnTheme } from '@monok-ui/styles/rn';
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
  preset: ThemePresetName;
  mode: ColorMode;
  theme: ThemeTokens;
  haptics?: HapticsDriver;
  motion: MotionDriver;
  hasActiveSheet: boolean;
  mountPortal: (id: string, node: ReactNode) => void;
  unmountPortal: (id: string) => void;
  setSheetActive: (id: string, active: boolean) => void;
}

const MonokNativeContext = createContext<MonokNativeContextValue | null>(null);

export interface MonokNativeProviderProps {
  preset?: ThemePresetName;
  mode?: ColorMode;
  haptics?: HapticsDriver;
  motion?: MotionDriver;
  children?: ReactNode;
}

/**
 * Root provider for React Native:
 * - Supplies pre-compiled RN theme tokens (zero CSS parsing)
 * - Hosts a built-in `<PortalHost>` so Sheets/Dialogs/Toasts avoid RN `<Modal>` freeze bugs
 * - Tracks `hasActiveSheet` so the root app surface smoothly scales behind (`0.925`) when a Sheet opens
 */
export function MonokNativeProvider({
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

  const theme = useMemo(() => resolveRnTheme(preset, mode), [preset, mode]);
  const hasActiveSheet = activeSheets.size > 0;

  const value = useMemo<MonokNativeContextValue>(
    () => ({
      preset,
      mode,
      theme,
      haptics,
      motion,
      hasActiveSheet,
      mountPortal,
      unmountPortal,
      setSheetActive,
    }),
    [preset, mode, theme, haptics, motion, hasActiveSheet, mountPortal, unmountPortal, setSheetActive]
  );

  const rootSurfaceStyle = hasActiveSheet
    ? {
        flex: 1,
        backgroundColor: theme.colors.canvas,
        transform: [{ scale: 0.925 }, { translateY: 8 }],
        borderRadius: 20,
        overflow: 'hidden',
      }
    : {
        flex: 1,
        backgroundColor: theme.colors.canvas,
      };

  return (
    <MonokNativeContext.Provider value={value}>
      <View
        data-monok-rn-root="true"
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

export function useMonokNative(): MonokNativeContextValue {
  const ctx = useContext(MonokNativeContext);
  if (!ctx) {
    const theme = resolveRnTheme('crisp', 'light');
    return {
      preset: 'crisp',
      mode: 'light',
      theme,
      motion: defaultMotionDriver,
      hasActiveSheet: false,
      mountPortal: () => {},
      unmountPortal: () => {},
      setSheetActive: () => {},
    };
  }
  return ctx;
}

export function useRnMachine<TSnapshot, TEvent, TProps>(
  create: (props: TProps) => Machine<TSnapshot, TEvent, TProps>,
  props: TProps
): [TSnapshot, (event: TEvent) => void] {
  const ref = useRef<Machine<TSnapshot, TEvent, TProps> | null>(null);
  if (!ref.current) ref.current = create(props);
  const machine = ref.current;

  useEffect(() => {
    machine.syncProps(props as Partial<TProps>);
  });

  useEffect(() => () => machine.destroy(), [machine]);

  const snapshot = useSyncExternalStore(
    (cb) => machine.subscribe(cb),
    () => machine.getSnapshot(),
    () => machine.getSnapshot()
  );

  return [snapshot, machine.send];
}
