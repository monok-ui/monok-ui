import React, { useEffect, useId, useMemo, type ReactNode } from 'react';
import {
  createCountdownMachine,
  createNumberInputMachine,
  createProgressMachine,
  createRatingMachine,
  type CountdownProps as CoreCountdownProps,
  type NumberInputProps as CoreNumberInputProps,
  type ProgressProps as CoreProgressProps,
  type RatingProps as CoreRatingProps,
} from '@monok-ui/core';
import { Panel, usePopupStyles } from './internal/popup.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export function Progress({ ...coreProps }: CoreProgressProps) {
  const { View } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const [snapshot] = useRnMachine(createProgressMachine, coreProps);
  const pct = `${snapshot.percent ?? 0}%`;

  return (
    <View
      role="progressbar"
      accessibilityRole="progressbar"
      accessibilityValue={{ min: snapshot.min, max: snapshot.max, now: snapshot.indeterminate ? undefined : snapshot.value }}
      data-scope="progress"
      style={{
        height: 8,
        width: '100%',
        borderRadius: 9999,
        overflow: 'hidden',
        backgroundColor: tokens.colors.well,
      }}
    >
      <View
        data-part="indicator"
        style={{
          height: '100%',
          width: pct,
          borderRadius: 9999,
          backgroundColor: tokens.colors.actionBackground,
        }}
      />
    </View>
  );
}

export function Rating({ ...coreProps }: CoreRatingProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens, haptics } = useMonokNative();
  const [snapshot, send] = useRnMachine(createRatingMachine, coreProps);
  const stars = useMemo(
    () => Array.from({ length: Math.max(1, snapshot.max) }, (_, i) => i + 1),
    [snapshot.max]
  );

  return (
    <View role="radiogroup" accessibilityRole="radiogroup" data-scope="rating" style={{ flexDirection: 'row', gap: 6 }}>
      {stars.map((star) => {
        const active = star <= snapshot.value;
        return (
          <Pressable
            key={star}
            role="radio"
            accessibilityRole="radio"
            accessibilityState={{ checked: snapshot.value === star, disabled: snapshot.disabled }}
            disabled={snapshot.disabled || snapshot.readOnly}
            onPress={() => {
              haptics?.selection?.();
              send({ type: 'SET', value: star });
            }}
          >
            <Text style={{ fontSize: 20, color: active ? tokens.colors.actionBackground : tokens.colors.fgMuted }}>
              {active ? '★' : '☆'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function NumberInput({ ...coreProps }: CoreNumberInputProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens, haptics } = useMonokNative();
  const [snapshot, send] = useRnMachine(createNumberInputMachine, coreProps);

  return (
    <View
      data-scope="stepper"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 9999,
        backgroundColor: tokens.colors.well,
        padding: 3,
        gap: 8,
      }}
    >
      <Pressable
        disabled={!snapshot.canDecrement}
        onPress={() => {
          haptics?.selection?.();
          send({ type: 'DECREMENT' });
        }}
        style={{
          width: 30,
          height: 30,
          borderRadius: 9999,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: tokens.colors.surface,
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: '700', color: tokens.colors.fgPrimary }}>−</Text>
      </Pressable>
      <Text style={{ fontSize: 14, fontWeight: '700', minWidth: 28, textAlign: 'center', color: tokens.colors.fgPrimary }}>
        {snapshot.formattedValue}
      </Text>
      <Pressable
        disabled={!snapshot.canIncrement}
        onPress={() => {
          haptics?.selection?.();
          send({ type: 'INCREMENT' });
        }}
        style={{
          width: 30,
          height: 30,
          borderRadius: 9999,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: tokens.colors.surface,
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: '700', color: tokens.colors.fgPrimary }}>+</Text>
      </Pressable>
    </View>
  );
}

export function NoticeBar({
  text,
  tone = 'info',
}: {
  text: string;
  tone?: 'info' | 'warning';
}) {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  return (
    <View
      data-scope="notice-bar"
      data-tone={tone}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 12,
        backgroundColor: tone === 'warning' ? tokens.colors.surface : tokens.colors.well,
        borderWidth: 1,
        borderColor: tokens.colors.hairline,
      }}
    >
      <Text style={{ fontSize: 13, fontWeight: '700', color: tokens.colors.fgPrimary }}>
        {tone === 'warning' ? '!' : 'i'}
      </Text>
      <Text style={{ fontSize: 13, color: tokens.colors.fgPrimary, flex: 1 }}>{text}</Text>
    </View>
  );
}

export function Result({
  status = 'info',
  title,
  description,
  extra,
}: {
  status?: 'success' | 'error' | 'info' | 'empty';
  title: string;
  description?: string;
  extra?: ReactNode;
}) {
  const { View, Text } = getRnPrimitives();
  const { tokens, nativeDesign } = useMonokNative();
  const glyph = status === 'success' ? '✓' : status === 'error' ? '!' : status === 'empty' ? '∅' : 'i';
  return (
    <View
      data-scope="result"
      data-status={status}
      style={{ ...nativeDesign.card(tokens, 'default'), alignItems: 'center', padding: 28, gap: 8 }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 9999,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: status === 'success' ? tokens.colors.successBackground : tokens.colors.well,
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: '700',
            color: status === 'success' ? tokens.colors.successForeground : tokens.colors.fgPrimary,
          }}
        >
          {glyph}
        </Text>
      </View>
      <Text style={{ fontSize: 16, fontWeight: '700', color: tokens.colors.fgPrimary }}>{title}</Text>
      {description ? (
        <Text style={{ fontSize: 13, color: tokens.colors.fgSecondary, textAlign: 'center' }}>{description}</Text>
      ) : null}
      {extra}
    </View>
  );
}

export function Price({
  value,
  currency = '¥',
  decimals = 2,
}: {
  value: number;
  currency?: string;
  decimals?: number;
}) {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const safe = Number.isFinite(value) ? value : 0;
  const fixed = Math.abs(safe).toFixed(Math.max(0, decimals));
  const [intPart = '0', decPart] = fixed.split('.');

  return (
    <View data-scope="price" style={{ flexDirection: 'row', alignItems: 'baseline' }}>
      {safe < 0 ? <Text style={{ color: tokens.colors.fgPrimary }}>-</Text> : null}
      <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.colors.fgSecondary }}>{currency}</Text>
      <Text style={{ fontSize: 20, fontWeight: '700', color: tokens.colors.fgPrimary }}>
        {intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
      </Text>
      {decPart !== undefined ? (
        <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.colors.fgSecondary }}>.{decPart}</Text>
      ) : null}
    </View>
  );
}

export function CountDown({ intervalMs = 1000, ...coreProps }: CoreCountdownProps) {
  const { Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const [snapshot, send] = useRnMachine(createCountdownMachine, { ...coreProps, intervalMs });

  useEffect(() => {
    if (!snapshot.running || snapshot.completed) return;
    const step = Math.max(25, intervalMs);
    const id = setInterval(() => send({ type: 'TICK', elapsedMs: step }), step);
    return () => clearInterval(id);
  }, [snapshot.running, snapshot.completed, intervalMs, send]);

  return (
    <Text data-scope="countdown" style={{ fontSize: 15, fontWeight: '700', color: tokens.colors.fgPrimary }}>
      {snapshot.formatted}
    </Text>
  );
}

export interface NativeActionSheetItem {
  id: string;
  label: string;
  destructive?: boolean;
  disabled?: boolean;
}

export interface NativeActionSheetDriver {
  present(request: {
    presentationId: string;
    title?: string;
    message?: string;
    items: NativeActionSheetItem[];
    cancelLabel: string;
  }): boolean;
}

/**
 * Unified React Native ActionSheet:
 * - Delegates to an optional `nativePresenter` (e.g. `@monok-ui/rn-native`) when provided & available
 * - Degrades cleanly to a Sculpted Solid JS bottom-sheet mounted in `<PortalHost>` otherwise
 */
export function ActionSheet({
  open,
  title,
  message,
  items,
  cancelLabel = '取消',
  nativePresenter,
  onSelect,
  onOpenChange,
}: {
  open: boolean;
  title?: string;
  message?: string;
  items: NativeActionSheetItem[];
  cancelLabel?: string;
  nativePresenter?: NativeActionSheetDriver;
  onSelect: (id: string) => void;
  onOpenChange: (open: boolean) => void;
}) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens, haptics, mountPortal, unmountPortal, nativeDesign } = useMonokNative();
  const portalId = useId();
  const popup = usePopupStyles();
  const sheetStyles = useMemo(() => nativeDesign.sheet(tokens), [nativeDesign, tokens]);

  useEffect(() => {
    if (!open) {
      unmountPortal(portalId);
      return;
    }

    if (nativePresenter) {
      const handled = nativePresenter.present({
        presentationId: portalId,
        title,
        message,
        items,
        cancelLabel,
      });
      if (handled) {
        unmountPortal(portalId);
        return;
      }
    }

    mountPortal(
      portalId,
      <View data-scope="action-sheet" data-part="backdrop" style={sheetStyles.backdropStyle}>
        <Pressable
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          onPress={() => onOpenChange(false)}
        />
        <Panel enterFrom={1} data-part="content" style={sheetStyles.contentStyle}>
          {title ? <Text style={sheetStyles.titleStyle}>{title}</Text> : null}
          {message ? <Text style={sheetStyles.descriptionStyle}>{message}</Text> : null}
          {items.map((item) => (
            <Pressable
              key={item.id}
              disabled={item.disabled}
              onPress={() => {
                haptics?.selection?.();
                onSelect(item.id);
                onOpenChange(false);
              }}
              style={{ paddingVertical: 14, borderTopWidth: 1, borderTopColor: tokens.colors.hairline }}
            >
              <Text
                style={{
                  fontSize: 15,
                  textAlign: 'center',
                  color: item.destructive ? popup.danger.color : tokens.colors.fgPrimary,
                }}
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
          <Pressable
            onPress={() => onOpenChange(false)}
            style={{ paddingVertical: 14, marginTop: 6 }}
          >
            <Text style={{ fontSize: 15, fontWeight: '700', textAlign: 'center', color: popup.secondary.color }}>
              {cancelLabel}
            </Text>
          </Pressable>
        </Panel>
      </View>
    );

    return () => unmountPortal(portalId);
  }, [
    open,
    portalId,
    nativePresenter,
    title,
    message,
    items,
    cancelLabel,
    sheetStyles,
    popup,
    tokens.colors,
    haptics,
    mountPortal,
    unmountPortal,
    onSelect,
    onOpenChange,
    View,
    Pressable,
    Text,
  ]);

  return null;
}
