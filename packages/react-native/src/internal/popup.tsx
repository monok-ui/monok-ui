import React, { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { computeFloatingPosition, type FloatingAlign, type FloatingSide } from '@monok-ui/core';
import type { NativeStyle } from '../design.js';
import { useMonokNative } from '../provider.js';
import { getRnPrimitives, type RnMeasurable } from '../runtime.js';
import { hiddenFromReaders } from '@monok-ui/adapters/react-native';
import { getAnimatedView, useEntrance } from './motion.js';

const FILL = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;
const PADDING = 8;

export function usePopupStyles() {
  const { tokens, nativeDesign } = useMonokNative();
  return useMemo(() => nativeDesign.popup(tokens), [nativeDesign, tokens]);
}

/** The shadow stays on the outer view, where nothing cuts it off. The light along the edge goes over the blur. */
function splitShadow(boxShadow: unknown): { light?: string; shadow?: string } {
  const all = String(boxShadow ?? '').split(/,(?![^(]*\))/).map((it) => it.trim()).filter(Boolean);
  const join = (light: boolean) => all.filter((it) => it.startsWith('inset') === light).join(', ') || undefined;
  return { light: join(true), shadow: join(false) };
}

/** Clears what `Backing` draws from the style of the outer view. */
function overBacking(style: NativeStyle): NativeStyle {
  const face: NativeStyle = { ...style, backgroundColor: 'transparent' };
  if (style.boxShadow) face.boxShadow = splitShadow(style.boxShadow).shadow;
  return face;
}

/** The blur under a floating part, with the color and the edge of the design over it. */
function Backing({ style }: { style: NativeStyle }) {
  const { View } = getRnPrimitives();
  const { nativeDesign, mode, tokens, reduceTransparency, blurTargetRef } = useMonokNative();
  // A blur cannot read the view it is in, so only what lies above the app has one.
  const aboveApp = useContext(AboveApp);
  const { backgroundColor, borderRadius, boxShadow } = style;
  if (!nativeDesign.renderBlur) return null;
  const blurs = aboveApp && !reduceTransparency;
  return (
    <View
      pointerEvents="none"
      style={{ ...FILL, borderRadius, overflow: 'hidden', backgroundColor: blurs ? undefined : tokens.colors.surface }}
    >
      {blurs ? nativeDesign.renderBlur({ target: blurTargetRef, mode }) : null}
      <View style={{ ...FILL, borderRadius, backgroundColor, boxShadow: splitShadow(boxShadow).light }} />
    </View>
  );
}

/** A bar or a round button of the design's floating material. It appears at once and stays. */
export function Bar({ style, children, ...rest }: { style?: NativeStyle; children?: ReactNode } & Record<string, unknown>) {
  const { nativeDesign, tokens } = useMonokNative();
  const AnimatedView = getAnimatedView();
  const face: NativeStyle = { borderRadius: 9999, ...(nativeDesign.bar ?? ((it) => nativeDesign.popup(it).panel))(tokens), ...style };
  return (
    <AnimatedView collapsable={false} {...rest} style={nativeDesign.renderBlur ? overBacking(face) : face}>
      <Backing style={face} />
      {children}
    </AnimatedView>
  );
}

/** Keeps bars at an edge of the screen, above the app and behind every dialog. */
export function EdgeLayer({ edge, children }: { edge: 'top' | 'bottom'; children: ReactNode }) {
  const { View } = getRnPrimitives();
  const { modals, insets } = useMonokNative();
  const covered = useSyncExternalStore(modals.subscribe, modals.getTopModal, modals.getTopModal) !== undefined;
  return (
    <Portal>
      <View
        pointerEvents="box-none"
        {...hiddenFromReaders(covered)}
        aria-hidden={covered || undefined}
        style={{ position: 'absolute', left: 0, right: 0, [edge]: insets[edge] + (edge === 'top' ? 8 : 16), paddingHorizontal: 16 }}
      >
        {children}
      </View>
    </Portal>
  );
}

/** A floating panel. In designs that blur, its color lies over the blur and under its content. */
export function Panel({
  style,
  enterFrom,
  ready,
  children,
  ...rest
}: {
  style: NativeStyle;
  /** Size it grows from. */
  enterFrom: number;
  ready?: boolean;
  children?: ReactNode;
} & Record<string, unknown>) {
  const { nativeDesign } = useMonokNative();
  const AnimatedView = getAnimatedView();
  const entrance = useEntrance(enterFrom, ready);
  const face: NativeStyle = { ...entrance, ...(nativeDesign.renderBlur ? overBacking(style) : style) };
  // Until it is placed, the caller keeps it invisible.
  if (ready !== false && entrance) face.opacity = entrance.opacity;
  return (
    <AnimatedView collapsable={false} {...rest} style={face}>
      <Backing style={style} />
      {children}
    </AnimatedView>
  );
}

const AboveApp = createContext(false);

/** Shows its children in the provider's layer above the app. */
export function Portal({ children }: { children: ReactNode }) {
  const id = useId();
  const { mountPortal, unmountPortal } = useMonokNative();
  useLayoutEffect(() => {
    mountPortal(id, <AboveApp.Provider value>{children}</AboveApp.Provider>);
  });
  useLayoutEffect(() => () => unmountPortal(id), [id, unmountPortal]);
  return null;
}

/** Registers an open dialog or sheet. Returns true while another one covers it. */
export function useModal(id: string, open: boolean): boolean {
  const { modals } = useMonokNative();
  useLayoutEffect(() => {
    modals.setModal(id, open);
    return () => modals.setModal(id, false);
  }, [modals, id, open]);
  const top = useSyncExternalStore(modals.subscribe, modals.getTopModal, modals.getTopModal);
  return open && top !== undefined && top !== id;
}

/** Lets the Android back button close the popup that opened last. */
export function useBackButton(open: boolean, onBack: () => void): void {
  const latest = useRef(onBack);
  latest.current = onBack;
  useEffect(() => {
    if (!open) return;
    const { BackHandler } = getRnPrimitives();
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      latest.current();
      return true;
    });
    return () => subscription.remove();
  }, [open]);
}

/** Height of the keyboard while it lies over the app. */
export function useKeyboardHeight(): number {
  const [height, setHeight] = useState(0);
  useEffect(() => {
    const { Keyboard, Platform } = getRnPrimitives();
    // Android resizes the window for the keyboard. iOS lets it cover the app.
    if (!Keyboard || Platform.OS !== 'ios') return;
    const shown = Keyboard.addListener('keyboardWillShow', (event) =>
      setHeight(event.endCoordinates?.height ?? 0)
    );
    const hidden = Keyboard.addListener('keyboardWillHide', () => setHeight(0));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return height;
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

function measure(node: RnMeasurable | null, done: (rect: Rect) => void): void {
  node?.measureInWindow?.((x, y, width, height) => done({ x, y, width, height }));
}

export interface AnchoredPopupProps {
  anchorRef: React.RefObject<RnMeasurable | null>;
  side: FloatingSide;
  align: FloatingAlign;
  sideOffset: number;
  matchWidth?: boolean;
  /** Called on a touch outside. Leave out for popups that let touches through. */
  onDismiss?: () => void;
  dismissLabel?: string;
  /** Accessibility props and extra style for the panel. */
  panelProps?: Record<string, unknown>;
  /** Size the panel grows from, in designs that move. */
  enterFrom?: number;
  children: (available: { maxHeight: number }) => ReactNode;
}

/** Places a panel next to its anchor with the same geometry the web components use. */
export function AnchoredPopup({
  anchorRef,
  side,
  align,
  sideOffset,
  matchWidth,
  onDismiss,
  dismissLabel,
  panelProps,
  enterFrom = 0.92,
  children,
}: AnchoredPopupProps) {
  const { View, Pressable } = getRnPrimitives();
  const { layerRef } = useMonokNative();
  const styles = usePopupStyles();
  const keyboard = useKeyboardHeight();
  const [frame, setFrame] = useState<{ anchor: Rect; layer: Rect } | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  const update = useCallback(() => {
    // Measuring both removes status bar and notch offsets, which differ between devices.
    measure(layerRef.current, (layer) => measure(anchorRef.current, (anchor) => setFrame({ anchor, layer })));
  }, [anchorRef, layerRef]);
  useEffect(update, [update, keyboard]);

  let placement: Record<string, unknown> = { top: 0, left: 0, opacity: 0 };
  let maxHeight = 320;
  if (frame) {
    const anchor = {
      ...frame.anchor,
      x: frame.anchor.x - frame.layer.x,
      y: frame.anchor.y - frame.layer.y,
    };
    const viewport = { width: frame.layer.width, height: frame.layer.height - keyboard };
    const above = anchor.y;
    const below = viewport.height - anchor.y - anchor.height;
    maxHeight = Math.max(96, Math.min(360, Math.max(above, below) - sideOffset - PADDING));
    const widths = {
      ...(matchWidth ? { minWidth: anchor.width } : undefined),
      maxWidth: viewport.width - PADDING * 2,
    };
    placement = { ...placement, ...widths };
    if (size) {
      const { x, y } = computeFloatingPosition({
        anchor,
        floating: size,
        viewport,
        side,
        align,
        sideOffset,
        collisionPadding: PADDING,
      });
      const from = (center: number, start: number, length: number) =>
        `${Math.round(Math.min(Math.max(center - start, 0), length))}px`;
      placement = {
        ...widths,
        left: x,
        top: y,
        // It grows from the middle of its anchor.
        transformOrigin: `${from(anchor.x + anchor.width / 2, x, size.width)} ${from(anchor.y + anchor.height / 2, y, size.height)}`,
      };
    }
  }

  return (
    <Portal>
      <View style={FILL} pointerEvents="box-none" onLayout={update}>
        {onDismiss ? (
          <Pressable
            style={FILL}
            focusable={false}
            tabIndex={-1}
            role="button"
            aria-label={dismissLabel}
            onPress={onDismiss}
          />
        ) : null}
        <Panel
          {...panelProps}
          enterFrom={enterFrom}
          ready={Boolean(frame && size)}
          onLayout={(event: { nativeEvent: { layout: { width: number; height: number } } }) => {
            const { width, height } = event.nativeEvent.layout;
            setSize((previous) =>
              previous && Math.abs(previous.width - width) < 1 && Math.abs(previous.height - height) < 1
                ? previous
                : { width, height }
            );
          }}
          style={{ ...styles.panel, ...(panelProps?.style as object), position: 'absolute', ...placement }}
        >
          {children({ maxHeight })}
        </Panel>
      </View>
    </Portal>
  );
}

export { FILL };
