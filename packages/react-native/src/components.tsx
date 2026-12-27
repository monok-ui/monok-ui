import React, { useEffect, useId, useMemo, useRef, type ReactNode } from 'react';
import {
  createAsyncActionMachine,
  createDialogMachine,
  createSwitchMachine,
  createTabsMachine,
  type AsyncActionProps,
  type DialogProps as CoreDialogProps,
  type SwitchProps as CoreSwitchProps,
  type TabItemSpec,
  type TabsProps as CoreTabsProps,
} from '@monok-ui/core';
import {
  type SolidButtonSize,
  type SolidButtonVariant,
} from '@monok-ui/styles/rn';
import { hiddenFromReaders } from './internal/accessibility.js';
import { getAnimatedView, SpringPressable, useSpringStyle } from './internal/motion.js';
import { Panel, useModal } from './internal/popup.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives, type RnAnimatedValueLike } from './runtime.js';

/** Reports an error nobody handled, so a failing action is never silent. */
function reportUnhandled(error: unknown): void {
  console.error(error);
}

export interface NativeButtonProps extends Omit<AsyncActionProps, 'onAction'> {
  variant?: SolidButtonVariant;
  size?: SolidButtonSize;
  doneDurationMs?: number;
  loading?: boolean;
  onPress?: () => void | Promise<void>;
  children?: ReactNode;
  /** Replaces the label while loading. */
  loadingLabel?: string;
  /** Shown briefly after the `onPress` promise resolves. */
  doneLabel?: string;
  'aria-label'?: string;
  onLongPress?: () => void;
  onPressOut?: () => void;
  onHoverIn?: () => void;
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
      {typeof content === 'string' || typeof content === 'number' ? (
        <Text data-part="label" allowFontScaling maxFontSizeMultiplier={1.35} style={textStyle}>
          {content}
        </Text>
      ) : (
        content
      )}
    </SpringPressable>
  );
}

export interface NativeSwitchProps extends CoreSwitchProps {
  label?: string;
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
  title?: string;
  description?: string;
  dismissThresholdPx?: number;
  children?: ReactNode;
}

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
export function Sheet({
  title,
  description,
  dismissThresholdPx = 56,
  children,
  ...coreProps
}: NativeSheetProps) {
  const { View, Pressable, Text, Animated, PanResponder, BackHandler, Platform } = getRnPrimitives();
  const { tokens, haptics, motion, mountPortal, unmountPortal, setSheetActive, nativeDesign, reduceMotion } = useMonokNative();
  const portalId = useId();

  const [snapshot, send] = useRnMachine(createDialogMachine, {
    ...coreProps,
    presentation: coreProps.presentation ?? 'sheet',
  });

  const dragTranslateYRef = useRef<RnAnimatedValueLike | null>(null);
  if (!dragTranslateYRef.current && Animated) {
    dragTranslateYRef.current = new Animated.Value(0);
  }
  const dragTranslateY = dragTranslateYRef.current;

  const dragFrom = useRef(0);

  const panResponder = useMemo(() => {
    if (!PanResponder) return null;
    const sheetSpring = tokens.motion.sheet?.rn;
    const handleRelease = (dy: number) => {
      if (dragTranslateY) {
        if (Animated?.spring && sheetSpring) {
          Animated.spring(dragTranslateY, {
            toValue: 0,
            ...sheetSpring,
            useNativeDriver: Platform.OS !== 'web',
          }).start();
        } else {
          dragTranslateY.setValue(0);
        }
      }
      if (dy >= dismissThresholdPx) {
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
      },
      onPanResponderMove: (_ev, gesture) => {
        const offset = computeRubberBandOffset(dragFrom.current + gesture.dy);
        dragTranslateY?.setValue(offset);
        motion.onDragFrame?.({ target: 'sheet.translateY', value: offset });
      },
      onPanResponderRelease: (_ev, gesture) => handleRelease(gesture.dy),
      onPanResponderTerminate: (_ev, gesture) => handleRelease(gesture.dy),
    });
  }, [PanResponder, Animated, dragTranslateY, dismissThresholdPx, haptics, motion, send, tokens.motion.sheet]);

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

  // Slides in once each time it opens, not when the theme changes while it is open.
  const wasOpen = useRef(false);
  useEffect(() => {
    const opens = snapshot.open && !wasOpen.current;
    wasOpen.current = snapshot.open;
    if (!opens || !dragTranslateY) return;
    const spring = tokens.motion.open && !reduceMotion ? tokens.motion.sheet?.rn : undefined;
    const slides = Boolean(spring && Animated?.spring);
    dragTranslateY.setValue(slides ? 700 : 0);
    if (slides) Animated!.spring!(dragTranslateY, { toValue: 0, ...spring, useNativeDriver: Platform.OS !== 'web' }).start();
  }, [snapshot.open, dragTranslateY, Animated, tokens.motion, reduceMotion]);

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

    const sheetNode = (
      <View
        data-scope="dialog"
        data-part="backdrop"
        data-presentation="sheet"
        data-state={snapshot.state}
        data-phase={snapshot.phase}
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
          accessibilityViewIsModal
          style={{
            ...sheetStyles.contentStyle,
            transform: [{ translateY: dragTranslateY ?? 0 }],
          }}
        >
          <View
            data-part="grabber"
            {...(panResponder?.panHandlers ?? {})}
            style={{ alignItems: 'center', paddingVertical: 8 }}
          >
            <View style={sheetStyles.grabberStyle} />
          </View>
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
        </Panel>
      </View>
    );

    mountPortal(portalId, sheetNode);
    return () => unmountPortal(portalId);
  }, [
    snapshot.present,
    snapshot.state,
    snapshot.phase,
    covered,
    portalId,
    sheetStyles,
    dragTranslateY,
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

  return null;
}

export interface NativeTabOption extends TabItemSpec {
  label: string;
  content?: ReactNode;
}

export interface NativeTabsProps extends Omit<CoreTabsProps, 'items'> {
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
          {activeItem.content}
        </View>
      ) : null}
    </View>
  );
}
