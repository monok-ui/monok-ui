import React, { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  createButtonMachine,
  createDialogMachine,
  createSwitchMachine,
  type ButtonProps as CoreButtonProps,
  type DialogProps as CoreDialogProps,
  type SwitchProps as CoreSwitchProps,
} from '@monok-ui/core';
import { resolveRnRecipe } from '@monok-ui/styles/rn';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export interface NativeButtonProps extends CoreButtonProps {
  children?: ReactNode;
  loadingLabel?: string;
  doneLabel?: string;
}

/**
 * React Native Button:
 * - Consumes Style Compiler's auto-split `containerStyle` and `textStyle`
 * - Platform-native press feel: iOS scale feedback vs Android `android_ripple`
 * - Fires `HapticsDriver.notificationSuccess` on async `done` morph transition
 */
export function Button({
  children,
  loadingLabel = '处理中…',
  doneLabel = '已完成 ✓',
  ...coreProps
}: NativeButtonProps) {
  const { Pressable, Text, Platform } = getRnPrimitives();
  const { preset, mode, theme, haptics } = useMonokNative();
  const [snapshot, send] = useRnMachine(createButtonMachine, coreProps);
  const prevStatus = useRef(snapshot.status);

  useEffect(() => {
    if (prevStatus.current !== 'done' && snapshot.status === 'done') {
      haptics?.notificationSuccess?.();
    }
    prevStatus.current = snapshot.status;
  }, [snapshot.status, haptics]);

  const recipe = resolveRnRecipe(preset, mode, 'button');
  const containerStyle = useMemo(
    () => ({
      ...recipe.parts.root?.containerStyle,
      ...recipe.variants.variant?.[snapshot.variant]?.root?.containerStyle,
      ...recipe.variants.size?.[snapshot.size]?.root?.containerStyle,
      ...(snapshot.status === 'done' ? recipe.states.done?.root?.containerStyle : undefined),
      ...(snapshot.disabled ? recipe.states.disabled?.root?.containerStyle : undefined),
      ...(snapshot.pressed && Platform.OS === 'ios' ? { transform: [{ scale: 0.96 }] } : undefined),
    }),
    [recipe, snapshot, Platform.OS]
  );

  const textStyle = useMemo(
    () => ({
      ...recipe.parts.label?.textStyle,
      ...recipe.variants.variant?.[snapshot.variant]?.label?.textStyle,
      ...recipe.variants.size?.[snapshot.size]?.label?.textStyle,
      ...(snapshot.status === 'done' ? recipe.states.done?.label?.textStyle : undefined),
    }),
    [recipe, snapshot]
  );

  const content =
    snapshot.status === 'loading'
      ? loadingLabel
      : snapshot.status === 'done'
        ? doneLabel
        : children;

  return (
    <Pressable
      role="button"
      accessibilityRole="button"
      accessibilityState={{ disabled: snapshot.disabled, busy: snapshot.status === 'loading' }}
      disabled={snapshot.disabled || snapshot.status === 'loading'}
      android_ripple={Platform.OS === 'android' ? { color: 'rgba(255,255,255,0.22)' } : undefined}
      onPressIn={() => send({ type: 'PRESS_START' })}
      onPressOut={() => send({ type: 'PRESS_END' })}
      onPress={() => {
        haptics?.impactLight?.();
        send({ type: 'PRESS' });
      }}
      data-scope="button"
      data-state={snapshot.status}
      data-variant={snapshot.variant}
      style={containerStyle}
    >
      {typeof content === 'string' || typeof content === 'number' ? (
        <Text data-part="label" allowFontScaling maxFontSizeMultiplier={1.35} style={textStyle}>
          {content}
        </Text>
      ) : (
        content
      )}
    </Pressable>
  );
}

export interface NativeSwitchProps extends CoreSwitchProps {
  label?: string;
}

/**
 * React Native Switch:
 * - Shares `@monok-ui/core` SwitchMachine
 * - Stretches thumb width (`24 -> 29`) while pressed (Apple elastic thumb detent)
 * - Fires `HapticsDriver.selection` + `MotionDriver.onSpringTransition` on toggle
 */
export function Switch({ label, ...coreProps }: NativeSwitchProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { preset, mode, theme, haptics, motion } = useMonokNative();
  const [snapshot, send] = useRnMachine(createSwitchMachine, coreProps);
  const prevChecked = useRef(snapshot.checked);

  useEffect(() => {
    if (prevChecked.current !== snapshot.checked) {
      haptics?.selection?.();
      motion.onSpringTransition?.({
        target: 'switch.thumb',
        toValue: snapshot.checked ? 20 : 0,
        spring: theme.motion.bouncy.rn,
      });
      prevChecked.current = snapshot.checked;
    }
  }, [snapshot.checked, haptics, motion, theme.motion.bouncy.rn]);

  const recipe = resolveRnRecipe(preset, mode, 'switch');
  const trackStyle = {
    ...recipe.parts.track?.containerStyle,
    ...(snapshot.checked ? recipe.states.checked?.track?.containerStyle : undefined),
    ...(snapshot.disabled ? recipe.states.disabled?.root?.containerStyle : undefined),
  };

  const thumbWidth = snapshot.pressed ? 29 : 24;
  const thumbOffset = snapshot.checked ? (snapshot.pressed ? 15 : 20) : 0;
  const thumbStyle = {
    ...recipe.parts.thumb?.containerStyle,
    width: thumbWidth,
    transform: [{ translateX: thumbOffset }],
  };

  return (
    <View style={recipe.parts.root?.containerStyle} data-scope="switch" data-state={snapshot.state}>
      <Pressable
        role="switch"
        accessibilityRole="switch"
        accessibilityState={{ checked: snapshot.checked, disabled: snapshot.disabled }}
        disabled={snapshot.disabled}
        onPressIn={() => send({ type: 'PRESS_START' })}
        onPressOut={() => send({ type: 'PRESS_END' })}
        onPress={() => send({ type: 'TOGGLE' })}
        data-part="track"
        data-state={snapshot.state}
        style={trackStyle}
      >
        <View data-part="thumb" style={thumbStyle} />
      </Pressable>
      {label ? (
        <Text
          data-part="label"
          allowFontScaling
          style={recipe.parts.label?.textStyle}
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
 * React Native Adaptive BottomSheet (backed by `@monok-ui/core` DialogMachine):
 * - Mounts inside `<PortalHost>` (avoids iOS nested `<Modal>` freeze bugs)
 * - Intercepts Android hardware Back button via `BackHandler`
 * - Drives scale-behind effect on `MonokNativeProvider`
 * - Exposes rubber-band drag-to-dismiss physics helper (`computeRubberBandOffset`)
 */
export function computeRubberBandOffset(deltaY: number): number {
  return deltaY < 0 ? Math.round(deltaY * 0.2) : deltaY;
}

export function Sheet({
  title,
  description,
  dismissThresholdPx = 56,
  children,
  ...coreProps
}: NativeSheetProps) {
  const { View, Pressable, Text, BackHandler } = getRnPrimitives();
  const { preset, mode, theme, haptics, motion, mountPortal, unmountPortal, setSheetActive } =
    useMonokNative();
  const portalId = useId();
  const [dragY, setDragY] = useState(0);

  const [snapshot, send] = useRnMachine(createDialogMachine, {
    ...coreProps,
    presentation: coreProps.presentation ?? 'sheet',
  });

  // Notify root surface for scale-behind animation
  useEffect(() => {
    setSheetActive(portalId, snapshot.open);
    if (snapshot.open) {
      motion.onSpringTransition?.({
        target: 'sheet.translateY',
        toValue: 0,
        spring: theme.motion.sheet.rn,
      });
    }
    return () => setSheetActive(portalId, false);
  }, [portalId, snapshot.open, setSheetActive, motion, theme.motion.sheet.rn]);

  // Intercept Android hardware back button while Sheet is open
  useEffect(() => {
    if (!snapshot.open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      send({ type: 'CLOSE', reason: 'back-button' });
      return true;
    });
    return () => sub.remove();
  }, [snapshot.open, BackHandler, send]);

  const recipe = resolveRnRecipe(preset, mode, 'dialog');

  const handleGestureDrag = (rawDeltaY: number) => {
    setDragY(computeRubberBandOffset(rawDeltaY));
  };

  const handleGestureRelease = (rawDeltaY: number) => {
    setDragY(0);
    if (rawDeltaY >= dismissThresholdPx) {
      haptics?.impactLight?.();
      send({ type: 'CLOSE', reason: 'gesture' });
    }
  };

  useEffect(() => {
    if (!snapshot.open) {
      unmountPortal(portalId);
      return;
    }

    const sheetNode = (
      <View
        data-scope="dialog"
        data-part="backdrop"
        data-presentation="sheet"
        data-state="open"
        style={recipe.parts.backdrop?.containerStyle}
      >
        <Pressable
          data-part="backdrop-dismiss"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          onPress={() => send({ type: 'CLOSE', reason: 'backdrop' })}
        />
        <View
          data-part="content"
          accessibilityViewIsModal
          style={{
            ...recipe.parts.content?.containerStyle,
            transform: [{ translateY: dragY }],
          }}
        >
          <Pressable
            data-part="grabber"
            onGestureDrag={handleGestureDrag}
            onGestureRelease={handleGestureRelease}
            style={{ alignItems: 'center', paddingVertical: 8 }}
          >
            <View style={recipe.parts.grabber?.containerStyle} />
          </Pressable>
          {title ? (
            <Text data-part="title" style={recipe.parts.title?.textStyle}>
              {title}
            </Text>
          ) : null}
          {description ? (
            <Text data-part="description" style={recipe.parts.description?.textStyle}>
              {description}
            </Text>
          ) : null}
          {children}
        </View>
      </View>
    );

    mountPortal(portalId, sheetNode);
    return () => unmountPortal(portalId);
  }, [
    snapshot.open,
    portalId,
    recipe,
    dragY,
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
