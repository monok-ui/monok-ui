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
import { createTranslator, type Machine, type MonokMessages } from '@monok-ui/core';
import type { ColorMode, DesignPackModeTokens } from '@monok-ui/tokens';
import { solidNativeDesign, type SolidPresetName } from '@monok-ui/styles/rn';
import type { NativeDesign } from './design.js';
import { hiddenFromReaders } from './internal/accessibility.js';
import {
  defaultMotionDriver,
  getRnPrimitives,
  type HapticsDriver,
  type MotionDriver,
  type RnMeasurable,
} from './runtime.js';

/** Follows a system setting, such as reduced motion. */
function useSystemSetting(event: string, read: 'isReduceMotionEnabled' | 'isReduceTransparencyEnabled'): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const { AccessibilityInfo } = getRnPrimitives();
    let current = true;
    AccessibilityInfo?.[read]?.().then(
      (value) => current && setOn(Boolean(value)),
      () => undefined
    );
    const subscription = AccessibilityInfo?.addEventListener?.(event, (value) => setOn(Boolean(value)));
    return () => {
      current = false;
      subscription?.remove();
    };
  }, [event, read]);
  return on;
}

interface PortalEntry {
  id: string;
  node: ReactNode;
}

function createPortalStore() {
  let entries: PortalEntry[] = [];
  /** Open dialogs and sheets, oldest first. */
  let modals: string[] = [];
  const listeners = new Set<() => void>();
  const commit = (next: PortalEntry[]) => {
    entries = next;
    for (const listener of Array.from(listeners)) listener();
  };
  return {
    getEntries: () => entries,
    getTopModal: () => modals.at(-1),
    setModal(id: string, open: boolean) {
      if (modals.includes(id) === open) return;
      modals = open ? [...modals, id] : modals.filter((other) => other !== id);
      commit(entries);
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    mount(id: string, node: ReactNode) {
      const exists = entries.some((entry) => entry.id === id);
      commit(
        exists
          ? entries.map((entry) => (entry.id === id ? { id, node } : entry))
          : [...entries, { id, node }]
      );
    },
    unmount(id: string) {
      if (entries.some((entry) => entry.id === id)) commit(entries.filter((entry) => entry.id !== id));
    },
  };
}

/** Shows popups above the app. Only this component re-renders when one opens. */
function PortalHost({ store }: { store: ReturnType<typeof createPortalStore> }) {
  const entries = useSyncExternalStore(store.subscribe, store.getEntries, store.getEntries);
  return (
    <>
      {entries.map((entry) => (
        <React.Fragment key={entry.id}>{entry.node}</React.Fragment>
      ))}
    </>
  );
}

type PortalStore = ReturnType<typeof createPortalStore>;

/** The app itself. Only this view re-renders when a modal opens, not the provider. */
function AppSurface({ store, style, children }: { store: PortalStore; style: object; children: ReactNode }) {
  const { View } = getRnPrimitives();
  const covered = useSyncExternalStore(store.subscribe, store.getTopModal, store.getTopModal) !== undefined;
  return (
    <View data-monok-rn-surface="true" {...hiddenFromReaders(covered)} style={style}>
      {children}
    </View>
  );
}

export interface MonokNativeContextValue {
  hasProvider: boolean;
  design: string;
  /** Component styles of the active Design Pack. */
  nativeDesign: NativeDesign;
  preset: string;
  mode: ColorMode;
  tokens: DesignPackModeTokens;
  /** Built-in text in the reader's language. */
  messages: MonokMessages;
  /** Layer that popups are positioned in. */
  layerRef: React.RefObject<RnMeasurable | null>;
  /** Which dialogs and sheets are open. */
  modals: Pick<PortalStore, 'subscribe' | 'getTopModal' | 'setModal'>;
  haptics?: HapticsDriver;
  motion: MotionDriver;
  /** The system asks for less motion. */
  reduceMotion: boolean;
  /** The system asks for opaque panels. */
  reduceTransparency: boolean;
  /** Room that the notch and the home bar take. */
  insets: NativeInsets;
  /** The app behind the popups, for designs that blur it. */
  blurTargetRef: React.RefObject<unknown>;
  hasActiveSheet: boolean;
  mountPortal: (id: string, node: ReactNode) => void;
  unmountPortal: (id: string) => void;
  setSheetActive: (id: string, active: boolean) => void;
}

const MonokNativeContext = createContext<MonokNativeContextValue | null>(null);

export interface NativeInsets {
  top: number;
  bottom: number;
}
const NO_INSETS: NativeInsets = { top: 0, bottom: 0 };

export interface MonokNativeProviderProps {
  /** Styles of a Design Pack, such as `liquidGlass()`. Sculpted Solid by default. */
  design?: string | NativeDesign;
  /** Color theme inside the Design Pack. */
  preset?: SolidPresetName | (string & {});
  /** Light or dark colors. It does not follow the system by itself. */
  mode?: ColorMode;
  /** Functions that play haptic feedback, such as from `expo-haptics`. Without them nothing vibrates. */
  haptics?: HapticsDriver;
  /** Callbacks for a sheet being dragged and a switch or sheet starting to move. Both move without it. */
  motion?: MotionDriver;
  /** Room for the notch and the home bar, such as the result of `useSafeAreaInsets()`. Bars and sheets stay clear of it. */
  insets?: NativeInsets;
  /** BCP-47 locale for built-in text. English, Simplified Chinese and Arabic are included. */
  locale?: string;
  /** Overrides for individual built-in messages. */
  messages?: Partial<MonokMessages>;
  /** The app. Popups are shown above it. */
  children?: ReactNode;
}

/**
 * Root provider for React Native:
 * - Supplies compact Sculpted Solid Design Pack tokens (zero 6x layout duplication)
 * - Hosts a built-in `<PortalHost>` so Sheets/Dialogs avoid RN `<Modal>` freeze bugs
 * - Tracks `hasActiveSheet` for the iOS scale-behind (`0.925`) root surface effect
 */
export function MonokNativeProvider({
  design = solidNativeDesign,
  preset: chosenPreset,
  mode = 'light',
  haptics,
  motion = defaultMotionDriver,
  insets: { top, bottom } = NO_INSETS,
  locale = 'en-US',
  messages: overrides,
  children,
}: MonokNativeProviderProps) {
  const { View } = getRnPrimitives();
  const [store] = useState(createPortalStore);
  const layerRef = useRef<RnMeasurable | null>(null);
  const blurTargetRef = useRef<unknown>(null);
  const reduceMotion = useSystemSetting('reduceMotionChanged', 'isReduceMotionEnabled');
  const reduceTransparency = useSystemSetting('reduceTransparencyChanged', 'isReduceTransparencyEnabled');
  const insets = useMemo(() => ({ top, bottom }), [top, bottom]);
  const messages = useMemo(() => createTranslator(locale, overrides).messages, [locale, overrides]);
  const [activeSheets, setActiveSheets] = useState<Set<string>>(() => new Set());

  const mountPortal = store.mount;
  const unmountPortal = store.unmount;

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

  const nativeDesign: NativeDesign = typeof design === 'string' ? solidNativeDesign : design;
  const designId = typeof design === 'string' ? design : design.id;
  const preset = chosenPreset ?? nativeDesign.defaultPreset;
  const tokens = useMemo(() => nativeDesign.resolveTokens(preset, mode), [nativeDesign, preset, mode]);
  const hasActiveSheet = activeSheets.size > 0;

  const value = useMemo<MonokNativeContextValue>(
    () => ({
      hasProvider: true,
      design: designId,
      nativeDesign,
      preset,
      mode,
      tokens,
      messages,
      layerRef,
      modals: store,
      haptics,
      motion,
      reduceMotion,
      reduceTransparency,
      insets,
      blurTargetRef,
      hasActiveSheet,
      mountPortal,
      unmountPortal,
      setSheetActive,
    }),
    [designId, nativeDesign, preset, mode, tokens, messages, store, haptics, motion, reduceMotion, reduceTransparency, insets, hasActiveSheet, mountPortal, unmountPortal, setSheetActive]
  );

  const rootSurfaceStyle = hasActiveSheet && nativeDesign.sheetPushesApp !== false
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

  const BlurTarget = nativeDesign.BlurTarget as React.ComponentType<Record<string, unknown>> | undefined;

  return (
    <MonokNativeContext.Provider value={value}>
      <View
        data-monok-rn-root="true"
        data-mk-design={designId}
        data-sheet-active={hasActiveSheet ? 'true' : 'false'}
        style={{ flex: 1, backgroundColor: '#000000' }}
      >
        <AppSurface store={store} style={rootSurfaceStyle}>
          {BlurTarget ? (
            <BlurTarget ref={blurTargetRef} style={{ flex: 1, backgroundColor: tokens.colors.canvas }}>
              {children}
            </BlurTarget>
          ) : (
            children
          )}
        </AppSurface>
        <View
          ref={layerRef}
          collapsable={false}
          data-monok-portal-host="true"
          pointerEvents="box-none"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
        >
          <PortalHost store={store} />
        </View>
      </View>
    </MonokNativeContext.Provider>
  );
}

let warnedMissingProvider = false;
const DEFAULT_MESSAGES = createTranslator('en-US').messages;
const NO_LAYER: React.RefObject<RnMeasurable | null> = { current: null };
const NO_MODALS = createPortalStore();
const NO_TARGET: React.RefObject<unknown> = { current: null };

export function resetMissingProviderWarningForTests(): void {
  warnedMissingProvider = false;
}

export function useMonokNative(): MonokNativeContextValue {
  const ctx = useContext(MonokNativeContext);
  if (!ctx) {
    const tokens = solidNativeDesign.resolveTokens('crisp', 'light');
    return {
      hasProvider: false,
      design: 'solid',
      nativeDesign: solidNativeDesign,
      preset: 'crisp',
      mode: 'light',
      tokens,
      messages: DEFAULT_MESSAGES,
      layerRef: NO_LAYER,
      modals: NO_MODALS,
      motion: defaultMotionDriver,
      reduceMotion: false,
      reduceTransparency: false,
      insets: NO_INSETS,
      blurTargetRef: NO_TARGET,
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
