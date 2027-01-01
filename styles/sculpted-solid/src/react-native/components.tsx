import React, { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  createAsyncActionMachine,
  createDialogMachine,
  createSwitchMachine,
  createTabsMachine,
  normalizeSnapHeight,
  resolveSheetSnapRelease,
  type AsyncActionProps,
  type DialogProps as CoreDialogProps,
  type SwitchProps as CoreSwitchProps,
  type TabItemSpec,
  type TabsProps as CoreTabsProps,
} from '@monok-ui/core';
import { type NativeButtonSize as SolidButtonSize, type NativeButtonVariant as SolidButtonVariant } from './design.js';
import { hiddenFromReaders } from '@monok-ui/adapters/react-native';
import { asText } from '@monok-ui/adapters/react-native';
import { getAnimatedView, SpringPressable, useSpringStyle } from './motion.js';
import { Panel, useModal } from './popup.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives, type RnAnimatedValueLike } from './runtime.js';

/** Reports an error nobody handled, so a failing action is never silent. */
function reportUnhandled(error: unknown): void {
  console.error(error);
}

export interface NativeButtonProps extends Omit<AsyncActionProps, 'onAction'> {
  /** Visual weight. Use one `primary` per screen, and `danger` only for what cannot be undone. */
  variant?: SolidButtonVariant;
  /** Height: 30, 36 or 44 pixels in the default design. `sm` and `md` accept touches 8 pixels around them. */
  size?: SolidButtonSize;
  /** How long `doneLabel` stays visible, in milliseconds. */
  doneDurationMs?: number;
  /** Shows the loading text and blocks presses. Overrides the state tracked from `onPress`. */
  loading?: boolean;
  /** Runs on press. Return a promise and the button shows the loading text until it settles. */
  onPress?: () => void | Promise<void>;
  /** Label. Plain text gets the style of the button. Next to an icon, put it in your own `Text`. */
  children?: ReactNode;
  /** Replaces the label while loading. */
  loadingLabel?: string;
  /** Shown briefly after the `onPress` promise resolves. */
  doneLabel?: string;
  /** Name for screen readers, needed when the button shows only an icon. */
  'aria-label'?: string;
  /** Called after holding for 350 milliseconds. `onPress` then does not run for that touch. */
  onLongPress?: () => void;
  /** Called when the finger lifts or leaves the button, and when the touch is cancelled. */
  onPressOut?: () => void;
  /** Called when a mouse pointer enters the button. iOS and Android do not report hover by default. */
  onHoverIn?: () => void;
  /** Called when a mouse pointer leaves the button. iOS and Android do not report hover by default. */
  onHoverOut?: () => void;
}

/**
 * React Native Button (Sculpted Solid Design Pack):
 * - Consumes compact static + runtime token styles (no 6x duplication, WCAG AA calibrated)
 * - Platform-native press feel: iOS scale feedback vs Android `android_ripple`
 * - Fires `HapticsDriver.notificationSuccess` on async `completed` transition
 */
export function Button({
  variant = 'primary',
  size = 'md',
  doneDurationMs = 1400,
  loading,
  pending,
  disabled,
  onPress,
  onComplete,
  onError,
  children,
  loadingLabel,
  doneLabel,
  'aria-label': ariaLabel,
  onLongPress,
  onPressOut,
  onHoverIn,
  onHoverOut,
}: NativeButtonProps) {
  const { Text, Platform } = getRnPrimitives();
  const { tokens, haptics, messages, nativeDesign } = useMonokNative();
  const [snapshot, send] = useRnMachine(createAsyncActionMachine, {
    disabled,
    pending: pending ?? loading,
    onAction: onPress,
    onComplete,
    onError: onError ?? reportUnhandled,
  });
  const prevStatus = useRef(snapshot.status);

  useEffect(() => {
    if (prevStatus.current !== 'completed' && snapshot.status === 'completed') {
      haptics?.notificationSuccess?.();
      send({
        type: 'SCHEDULE_RESET',
        afterMs: doneLabel ? doneDurationMs : 0,
        opSeq: snapshot.activeOpSeq,
      });
    }
    prevStatus.current = snapshot.status;
  }, [snapshot.status, snapshot.activeOpSeq, doneDurationMs, doneLabel, haptics, send]);

  const { containerStyle, textStyle } = useMemo(
    () =>
      nativeDesign.button(tokens, {
        variant,
        size,
        completed: snapshot.status === 'completed' && Boolean(doneLabel),
        disabled: snapshot.disabled,
        pressed: snapshot.pressed,
        isIos: Platform.OS === 'ios',
      }),
    [nativeDesign, tokens, variant, size, doneLabel, snapshot.status, snapshot.disabled, snapshot.pressed, Platform.OS]
  );

  const content =
    snapshot.status === 'pending'
      ? loadingLabel ?? messages.loading
      : snapshot.status === 'completed' && doneLabel
        ? doneLabel
        : children;

  return (
    <SpringPressable
      role="button"
      accessibilityRole="button"
      accessibilityState={{ disabled: snapshot.disabled, busy: snapshot.pending }}
      aria-label={ariaLabel}
      aria-busy={snapshot.pending || undefined}
      hitSlop={size === 'lg' ? undefined : 8}
      disabled={!snapshot.interactive}
      // Designs with a press spring look the same on both systems.
      android_ripple={
        Platform.OS === 'android' && !tokens.motion.press ? { color: 'rgba(255,255,255,0.22)' } : undefined
      }
      onPressIn={() => send({ type: 'PRESS_START' })}
      onPressOut={() => {
        send({ type: 'PRESS_END' });
        onPressOut?.();
      }}
      onLongPress={onLongPress}
      delayLongPress={350}
      onHoverIn={onHoverIn}
      onHoverOut={onHoverOut}
      onPress={() => {
        haptics?.impactLight?.();
        send({ type: 'TRIGGER' });
      }}
      data-scope="button"
      data-state={snapshot.status}
      data-variant={variant}
      style={containerStyle}
    >
      {asText(content, textStyle, { 'data-part': 'label', allowFontScaling: true, maxFontSizeMultiplier: 1.35 })}
    </SpringPressable>
  );
}

export interface NativeSwitchProps extends CoreSwitchProps {
  /** Text next to the switch. A press on it toggles the switch too. */
  label?: string;
  /** Name for screen readers when there is no visible label. */
  'aria-label'?: string;
}

/**
 * React Native Switch:
 * - Shares `@monok-ui/core` SwitchMachine
 * - Stretches thumb width (`24 -> 29`) while pressed
 * - Fires `HapticsDriver.selection` + `MotionDriver.onSpringTransition` on toggle
 */
export function Switch({ label, 'aria-label': ariaLabel, ...coreProps }: NativeSwitchProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens, haptics, motion, nativeDesign } = useMonokNative();
  const [snapshot, send] = useRnMachine(createSwitchMachine, coreProps);
  const prevChecked = useRef(snapshot.checked);

  useEffect(() => {
    if (prevChecked.current !== snapshot.checked) {
      haptics?.selection?.();
      const bouncySpring = tokens.motion.bouncy?.rn;
      if (bouncySpring) {
        motion.onSpringTransition?.({
          target: 'switch.thumb',
          toValue: snapshot.checked ? 20 : 0,
          spring: bouncySpring,
        });
      }
      prevChecked.current = snapshot.checked;
    }
  }, [snapshot.checked, haptics, motion, tokens.motion.bouncy]);

  const { rootStyle, trackStyle, thumbStyle, labelStyle } = useMemo(
    () =>
      nativeDesign.switch(tokens, {
        checked: snapshot.checked,
        pressed: snapshot.pressed,
        disabled: snapshot.disabled,
      }),
    [nativeDesign, tokens, snapshot.checked, snapshot.pressed, snapshot.disabled]
  );

  const AnimatedView = getAnimatedView();
  const thumb = useSpringStyle(thumbStyle, tokens.motion.thumb?.rn);

  return (
    <View style={rootStyle} data-scope="switch" data-state={snapshot.state}>
      <Pressable
        role="switch"
        accessibilityRole="switch"
        accessibilityState={{ checked: snapshot.checked, disabled: snapshot.disabled }}
        aria-checked={snapshot.checked}
        aria-label={label ?? ariaLabel}
        hitSlop={8}
        disabled={snapshot.disabled}
        onPressIn={() => send({ type: 'PRESS_START' })}
        onPressOut={() => send({ type: 'PRESS_END' })}
        onPress={() => send({ type: 'TOGGLE' })}
        data-part="track"
        data-state={snapshot.state}
        style={trackStyle}
      >
        <AnimatedView data-part="thumb" style={thumb} />
      </Pressable>
      {label ? (
        <Text
          data-part="label"
          allowFontScaling
          style={labelStyle}
          onPress={() => send({ type: 'TOGGLE' })}
        >
          {label}
        </Text>
      ) : null}
    </View>
  );
}

export interface NativeSheetProps extends CoreDialogProps {
  /** Heading at the top of the sheet. */
  title?: string;
  /** One or two sentences under the title. */
  description?: string;
  /** How far it has to be dragged down to close, in pixels. Not used with `detents`. */
  dismissThresholdPx?: number;
  /** Lets the sheet be dragged down to close or between detents. */
  draggable?: boolean;
  /** Heights the sheet can be dragged to, from low to high: parts of the screen up to 1, or pixels. */
  detents?: readonly number[];
  /** Controlled height, as a position in `detents`. */
  detent?: number;
  /** Height it opens with. */
  defaultDetent?: number;
  /** Called with the new position in `detents`. */
  onDetentChange?: (index: number) => void;
  /** Content under the title and description. */
  children?: ReactNode;
}

const NO_DETENTS: readonly number[] = [];

/**
 * Pure rubber-band resistance curve for upward overscroll on BottomSheet drag.
 */
export function computeRubberBandOffset(deltaY: number): number {
  return deltaY < 0 ? Math.round(deltaY * 0.2) : deltaY;
}

/**
 * React Native Adaptive BottomSheet (backed by `@monok-ui/core` DialogMachine):
 * - Mounts inside `<PortalHost>` (avoids iOS nested `<Modal>` freeze bugs)
 * - Continuous drag motion lives strictly on `Animated.Value` + `PanResponder` / `MotionDriver`
 *   (ZERO per-frame React `setState` or Portal re-renders!)
 * - Sends ONLY discrete lifecycle events (`REQUEST_CLOSE { reason: 'gesture' }`) to Core FSM
 */
/** Starts a movement once its view exists. A view that goes away, even for a moment, stops its movement. */
function OnMount({ run }: { run: () => void }) {
  const latest = useRef(run);
  latest.current = run;
  useEffect(() => latest.current(), []);
  return null;
}

export function Sheet({
  title,
  description,
  dismissThresholdPx = 56,
  detents = NO_DETENTS,
  draggable = true,
  detent,
  defaultDetent = 0,
  onDetentChange,
  children,
  ...coreProps
}: NativeSheetProps) {
  const { View, Pressable, Text, Animated, PanResponder, BackHandler, Platform } = getRnPrimitives();
  const { tokens, haptics, motion, messages, insets, mountPortal, unmountPortal, setSheetActive, nativeDesign, reduceMotion } = useMonokNative();
  const AnimatedView = getAnimatedView();
  const portalId = useId();
  const [ownDetent, setOwnDetent] = useState(defaultDetent);
  const [containerHeight, setContainerHeight] = useState(700);
  const hasDetents = detents.length > 0;
  const activeDetent = hasDetents
    ? Math.min(detents.length - 1, Math.max(0, detent ?? ownDetent))
    : 0;
  const dismissible = coreProps.closeOnBackdrop !== false;

  const [snapshot, send] = useRnMachine(createDialogMachine, {
    ...coreProps,
    presentation: coreProps.presentation ?? 'sheet',
  });

  const dragTranslateYRef = useRef<RnAnimatedValueLike | null>(null);
  if (!dragTranslateYRef.current && Animated) {
    dragTranslateYRef.current = new Animated.Value(0);
  }
  const dragTranslateY = dragTranslateYRef.current;

  const sheetHeightRef = useRef<RnAnimatedValueLike | null>(null);
  if (!sheetHeightRef.current && Animated) {
    sheetHeightRef.current = new Animated.Value(
      hasDetents ? normalizeSnapHeight(detents[activeDetent]!, containerHeight) : 0
    );
  }
  const sheetHeight = sheetHeightRef.current;

  const dragFrom = useRef(0);
  const dragStartHeight = useRef(0);
  const latestDetentState = useRef({
    detents,
    hasDetents,
    activeDetent,
    containerHeight,
    dismissible,
    onDetentChange,
    detentControlled: detent !== undefined,
  });
  latestDetentState.current = {
    detents,
    hasDetents,
    activeDetent,
    containerHeight,
    dismissible,
    onDetentChange,
    detentControlled: detent !== undefined,
  };

  const snapToHeight = (targetHeight: number, animated: boolean) => {
    if (!sheetHeight) return;
    const sheetSpring = tokens.motion.sheet?.rn;
    if (animated && Animated?.spring && sheetSpring && !reduceMotion) {
      Animated.spring(sheetHeight, {
        toValue: targetHeight,
        ...sheetSpring,
        useNativeDriver: false,
      }).start();
    } else {
      sheetHeight.setValue(targetHeight);
    }
  };

  useEffect(() => {
    if (!hasDetents) return;
    const target = normalizeSnapHeight(detents[activeDetent]!, containerHeight);
    snapToHeight(target, snapshot.open);
  }, [hasDetents, detents, activeDetent, containerHeight, snapshot.open]);

  const panResponder = useMemo(() => {
    if (!PanResponder || !draggable) return null;
    const sheetSpring = tokens.motion.sheet?.rn;
    const springBackY = () => {
      if (!dragTranslateY) return;
      if (Animated?.spring && sheetSpring && !reduceMotion) {
        Animated.spring(dragTranslateY, {
          toValue: 0,
          ...sheetSpring,
          useNativeDriver: Platform.OS !== 'web',
        }).start();
      } else {
        dragTranslateY.setValue(0);
      }
    };

    const handleRelease = (dy: number, vy: number) => {
      const ds = latestDetentState.current;
      if (ds.hasDetents) {
        const result = resolveSheetSnapRelease({
          snapPoints: [...ds.detents],
          activeIndex: ds.activeDetent,
          currentOffset: dy,
          velocityPxPerMs: vy,
          containerHeight: ds.containerHeight,
          dismissible: ds.dismissible,
        });
        springBackY();
        if (result.action === 'dismiss') {
          haptics?.impactLight?.();
          send({ type: 'REQUEST_CLOSE', reason: 'gesture' });
        } else {
          const targetH = normalizeSnapHeight(ds.detents[result.index]!, ds.containerHeight);
          snapToHeight(targetH, true);
          if (result.index !== ds.activeDetent) {
            haptics?.selection?.();
            if (!ds.detentControlled) setOwnDetent(result.index);
            ds.onDetentChange?.(result.index);
          }
        }
        return;
      }

      springBackY();
      if (ds.dismissible && dy >= dismissThresholdPx) {
        haptics?.impactLight?.();
        send({ type: 'REQUEST_CLOSE', reason: 'gesture' });
      } else if (sheetSpring) {
        motion.onSpringTransition?.({
          target: 'sheet.translateY',
          toValue: 0,
          spring: sheetSpring,
        });
      }
    };

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_ev, gesture) => Math.abs(gesture.dy) > 2,
      onPanResponderGrant: () => {
        // The sheet may still be sliding in. It stays under the finger.
        dragFrom.current = 0;
        dragTranslateY?.stopAnimation?.((value) => {
          dragFrom.current = value;
        });
        const ds = latestDetentState.current;
        if (ds.hasDetents) {
          dragStartHeight.current = normalizeSnapHeight(ds.detents[ds.activeDetent]!, ds.containerHeight);
          sheetHeight?.stopAnimation?.((value) => {
            dragStartHeight.current = value;
          });
        }
      },
      onPanResponderMove: (_ev, gesture) => {
        const ds = latestDetentState.current;
        if (ds.hasDetents && sheetHeight) {
          const lowest = normalizeSnapHeight(ds.detents[0]!, ds.containerHeight);
          const highest = normalizeSnapHeight(ds.detents[ds.detents.length - 1]!, ds.containerHeight);
          const rawHeight = dragStartHeight.current - gesture.dy;
          if (rawHeight < lowest) {
            sheetHeight.setValue(lowest);
            const drop = lowest - rawHeight;
            dragTranslateY?.setValue(drop);
            motion.onDragFrame?.({ target: 'sheet.translateY', value: drop });
          } else if (rawHeight > highest) {
            const extra = (rawHeight - highest) * 0.2;
            sheetHeight.setValue(highest + extra);
            dragTranslateY?.setValue(0);
          } else {
            sheetHeight.setValue(rawHeight);
            dragTranslateY?.setValue(0);
          }
          return;
        }
        const offset = computeRubberBandOffset(dragFrom.current + gesture.dy);
        dragTranslateY?.setValue(offset);
        motion.onDragFrame?.({ target: 'sheet.translateY', value: offset });
      },
      onPanResponderRelease: (_ev, gesture) => handleRelease(gesture.dy, gesture.vy ?? 0),
      onPanResponderTerminate: (_ev, gesture) => handleRelease(gesture.dy, gesture.vy ?? 0),
    });
  }, [PanResponder, Animated, Platform.OS, draggable, dragTranslateY, sheetHeight, dismissThresholdPx, haptics, motion, reduceMotion, send, tokens.motion.sheet]);

  // Notify root surface for scale-behind animation
  useEffect(() => {
    setSheetActive(portalId, snapshot.open);
    const sheetSpring = tokens.motion.sheet?.rn;
    if (snapshot.open && sheetSpring) {
      motion.onSpringTransition?.({
        target: 'sheet.translateY',
        toValue: 0,
        spring: sheetSpring,
      });
    }
    return () => setSheetActive(portalId, false);
  }, [portalId, snapshot.open, setSheetActive, motion, tokens.motion.sheet]);

  const slideSpring = tokens.motion.open && !reduceMotion && Animated?.spring ? tokens.motion.sheet?.rn : undefined;
  // Slides in once each time it opens, not when the theme changes while it is open.
  const wasOpen = useRef(false);
  useEffect(() => {
    const opens = snapshot.open && !wasOpen.current;
    wasOpen.current = snapshot.open;
    if (!opens || !dragTranslateY) return;
    dragTranslateY.setValue(slideSpring ? 700 : 0);
  }, [snapshot.open, dragTranslateY, slideSpring]);
  const slideIn = useCallback(() => {
    if (!slideSpring || !dragTranslateY) return;
    Animated!.spring!(dragTranslateY, { toValue: 0, ...slideSpring, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [Animated, Platform.OS, dragTranslateY, slideSpring]);

  // Intercept Android hardware back button while Sheet is open
  useEffect(() => {
    if (!snapshot.open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      send({ type: 'REQUEST_CLOSE', reason: 'back-button' });
      return true;
    });
    return () => sub.remove();
  }, [snapshot.open, BackHandler, send]);

  const sheetStyles = useMemo(() => nativeDesign.sheet(tokens), [nativeDesign, tokens]);
  const covered = useModal(portalId, snapshot.present);

  useEffect(() => {
    if (!snapshot.present) {
      unmountPortal(portalId);
      return;
    }

    const { padding = 0, paddingTop = padding, paddingBottom = padding } = sheetStyles.contentStyle;
    const basePaddingBottom = Number(paddingBottom);
    const stepDetent = (delta: -1 | 1) => {
      if (!hasDetents) return;
      const next = Math.min(detents.length - 1, Math.max(0, activeDetent + delta));
      if (next === activeDetent) return;
      if (detent === undefined) setOwnDetent(next);
      onDetentChange?.(next);
    };

    const sheetNode = (
      <View
        data-scope="dialog"
        data-part="backdrop"
        data-presentation="sheet"
        data-state={snapshot.state}
        data-phase={snapshot.phase}
        onLayout={(event: { nativeEvent?: { layout?: { height?: number } } }) => {
          const h = event.nativeEvent?.layout?.height;
          if (typeof h === 'number' && h > 0) setContainerHeight(h);
        }}
        {...hiddenFromReaders(covered)}
        style={sheetStyles.backdropStyle}
      >
        <Pressable
          data-part="backdrop-dismiss"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          onPress={() => send({ type: 'REQUEST_CLOSE', reason: 'backdrop' })}
        />
        <Panel
          enterFrom={1}
          data-part="content"
          data-detent={hasDetents ? String(activeDetent) : undefined}
          accessibilityViewIsModal
          style={{
            ...sheetStyles.contentStyle,
            padding: 0,
            paddingTop: 0,
            transform: [{ translateY: dragTranslateY ?? 0 }],
          }}
        >
          {snapshot.open ? <OnMount run={slideIn} /> : null}
          {/* Native code moves the panel, and it cannot change a height in the same view. */}
          <AnimatedView
            style={{
              padding,
              paddingTop,
              paddingBottom: basePaddingBottom + insets.bottom,
              ...(hasDetents
                ? {
                    height: sheetHeight ?? normalizeSnapHeight(detents[activeDetent]!, containerHeight),
                    maxHeight: Math.max(120, containerHeight - 24),
                  }
                : undefined),
            }}
          >
            {draggable ? (
              <View
                data-part="grabber"
                {...(panResponder?.panHandlers ?? {})}
                accessibilityRole={hasDetents && detents.length > 1 ? 'adjustable' : undefined}
                aria-label={hasDetents && detents.length > 1 ? messages.sheetHeight : undefined}
                aria-valuemin={hasDetents && detents.length > 1 ? 0 : undefined}
                aria-valuemax={hasDetents && detents.length > 1 ? detents.length - 1 : undefined}
                aria-valuenow={hasDetents && detents.length > 1 ? activeDetent : undefined}
                accessibilityValue={
                  hasDetents && detents.length > 1
                    ? { min: 0, max: detents.length - 1, now: activeDetent }
                    : undefined
                }
                accessibilityActions={
                  hasDetents && detents.length > 1
                    ? [{ name: 'increment' }, { name: 'decrement' }]
                    : undefined
                }
                onAccessibilityAction={(event: { nativeEvent: { actionName: string } }) => {
                  if (event.nativeEvent.actionName === 'increment') stepDetent(1);
                  else if (event.nativeEvent.actionName === 'decrement') stepDetent(-1);
                }}
                style={{ alignItems: 'center', paddingVertical: 8, minHeight: 28, cursor: 'grab', userSelect: 'none' }}
              >
                <View style={sheetStyles.grabberStyle} />
              </View>
            ) : null}
            {title ? (
              <Text data-part="title" style={sheetStyles.titleStyle}>
                {title}
              </Text>
            ) : null}
            {description ? (
              <Text data-part="description" style={sheetStyles.descriptionStyle}>
                {description}
              </Text>
            ) : null}
            {children}
          </AnimatedView>
        </Panel>
      </View>
    );

    mountPortal(portalId, sheetNode);
  }, [
    snapshot.present,
    snapshot.state,
    snapshot.phase,
    covered,
    portalId,
    sheetStyles,
    dragTranslateY,
    slideIn,
    sheetHeight,
    hasDetents,
    detents,
    activeDetent,
    detent,
    onDetentChange,
    containerHeight,
    draggable,
    insets.bottom,
    messages.sheetHeight,
    panResponder,
    title,
    description,
    children,
    mountPortal,
    unmountPortal,
    send,
    View,
    Pressable,
    Text,
  ]);

  useEffect(() => () => unmountPortal(portalId), [portalId, unmountPortal]);

  return null;
}

export interface NativeTabOption extends TabItemSpec {
  /** Text of the tab. */
  label: string;
  /** Panel shown while the tab is selected. Only the selected panel is mounted. */
  content?: ReactNode;
}

export interface NativeTabsProps extends Omit<CoreTabsProps, 'items'> {
  /** Tabs in order, each with a label and its panel content. */
  items: NativeTabOption[];
}

export function Tabs({ items, ...coreProps }: NativeTabsProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens, haptics, nativeDesign } = useMonokNative();
  const itemSpecs = useMemo(
    () => items.map(({ value, disabled }) => ({ value, disabled })),
    [items]
  );
  const [snapshot, send] = useRnMachine(createTabsMachine, {
    ...coreProps,
    items: itemSpecs,
  });

  const activeItem = items.find((item) => item.value === snapshot.value);
  const baseListStyle = nativeDesign.tabs(tokens, false).listStyle;

  return (
    <View data-scope="tabs" data-part="root" style={{ gap: 14 }}>
      <View role="tablist" accessibilityRole="tablist" data-part="list" style={baseListStyle}>
        {items.map((item) => {
          const active = snapshot.value === item.value;
          const styles = nativeDesign.tabs(tokens, active);
          return (
            <Pressable
              key={item.value}
              role="tab"
              accessibilityRole="tab"
              accessibilityState={{ selected: active, disabled: Boolean(item.disabled) }}
              aria-selected={active}
              hitSlop={6}
              disabled={item.disabled}
              data-part="trigger"
              data-state={active ? 'active' : 'inactive'}
              style={styles.triggerStyle}
              onPress={() => {
                haptics?.selection?.();
                send({ type: 'SELECT', value: item.value });
              }}
            >
              <Text style={styles.triggerTextStyle}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {activeItem?.content !== undefined ? (
        <View data-part="panel" data-value={activeItem.value}>
          {asText(activeItem.content, { fontSize: 14, lineHeight: 21, color: tokens.colors.fgPrimary })}
        </View>
      ) : null}
    </View>
  );
}
