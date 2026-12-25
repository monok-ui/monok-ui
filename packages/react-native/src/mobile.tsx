import React, { useMemo, type ReactNode } from 'react';
import {
  createHoldToConfirmMachine,
  createRadioGroupMachine,
  type HoldToConfirmProps as CoreHoldProps,
  type RadioGroupProps as CoreRadioGroupProps,
  type RadioItemSpec,
} from '@monok-ui/core';
import { getSolidBadgeRnStyles, getSolidCardRnStyles } from '@monok-ui/styles/rn';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export function LivePill({ label, active = true }: { label: string; active?: boolean }) {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  return (
    <View
      data-scope="live-pill"
      data-active={active ? 'true' : 'false'}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        height: 32,
        paddingHorizontal: 13,
        borderRadius: 9999,
        backgroundColor: tokens.colors.inkBottom,
      }}
    >
      <View
        style={{
          width: 7,
          height: 7,
          borderRadius: 9999,
          backgroundColor: tokens.colors.successAccent,
        }}
      />
      <Text style={{ fontSize: 12.5, fontWeight: '600', color: tokens.colors.inkForeground }}>
        {label}
      </Text>
    </View>
  );
}

export function SegmentedControl({
  items,
  ...coreProps
}: Omit<CoreRadioGroupProps, 'items'> & { items: Array<RadioItemSpec & { label: string }> }) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens, haptics } = useMonokNative();
  const itemSpecs = useMemo(() => items.map(({ value, disabled }) => ({ value, disabled })), [items]);
  const [snapshot, send] = useRnMachine(createRadioGroupMachine, { ...coreProps, items: itemSpecs });

  return (
    <View
      role="radiogroup"
      accessibilityRole="radiogroup"
      data-scope="segmented"
      style={{
        flexDirection: 'row',
        padding: 3,
        gap: 2,
        borderRadius: 9999,
        backgroundColor: tokens.colors.well,
      }}
    >
      {items.map((item) => {
        const checked = snapshot.value === item.value;
        return (
          <Pressable
            key={item.value}
            role="radio"
            accessibilityRole="radio"
            accessibilityState={{ checked, disabled: Boolean(item.disabled) }}
            disabled={snapshot.disabled || item.disabled}
            onPress={() => {
              haptics?.selection?.();
              send({ type: 'SELECT', value: item.value });
            }}
            style={{
              paddingVertical: 6,
              paddingHorizontal: 13,
              borderRadius: 9999,
              backgroundColor: checked ? tokens.colors.surface : 'transparent',
            }}
          >
            <Text
              style={{
                fontSize: 12.5,
                fontWeight: '600',
                color: checked ? tokens.colors.fgPrimary : tokens.colors.fgSecondary,
              }}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function ToolCallCard({
  toolName,
  status,
  detail,
}: {
  toolName: string;
  status: 'running' | 'success' | 'error';
  detail?: string;
}) {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const badge = getSolidBadgeRnStyles(
    tokens,
    status === 'success' ? 'success' : status === 'running' ? 'accent' : 'solid'
  );
  const statusLabel = status === 'success' ? '已完成' : status === 'running' ? '执行中' : '失败';

  return (
    <View data-scope="tool-call" data-state={status} style={getSolidCardRnStyles(tokens, 'flat')}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 13, fontWeight: '600', color: tokens.colors.fgPrimary }}>
          {toolName}
        </Text>
        <View style={badge.containerStyle}>
          <Text style={badge.textStyle}>{statusLabel}</Text>
        </View>
      </View>
      {detail ? (
        <Text style={{ fontSize: 12, color: tokens.colors.fgSecondary, marginTop: 6 }}>{detail}</Text>
      ) : null}
    </View>
  );
}

export interface NativeHoldToConfirmProps extends CoreHoldProps {
  label?: string;
  holdingLabel?: string;
  confirmedLabel?: string;
  children?: ReactNode;
}

export function HoldToConfirm({
  label = '按住确认',
  holdingLabel = '继续按住…',
  confirmedLabel = '已确认 ✓',
  ...coreProps
}: NativeHoldToConfirmProps) {
  const { Pressable, Text } = getRnPrimitives();
  const { tokens, haptics } = useMonokNative();
  const [snapshot, send] = useRnMachine(createHoldToConfirmMachine, coreProps);
  const display =
    snapshot.status === 'confirmed'
      ? confirmedLabel
      : snapshot.status === 'holding'
        ? holdingLabel
        : label;

  return (
    <Pressable
      role="button"
      accessibilityRole="button"
      accessibilityState={{ disabled: snapshot.disabled }}
      disabled={snapshot.disabled}
      data-scope="hold-confirm"
      data-state={snapshot.status}
      onPressIn={() => {
        haptics?.impactLight?.();
        send({ type: 'HOLD_START' });
      }}
      onPressOut={() => send({ type: 'HOLD_END' })}
      style={{
        height: 40,
        paddingHorizontal: 20,
        borderRadius: tokens.radii.button ?? 9999,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor:
          snapshot.status === 'confirmed' ? tokens.colors.successBackground : tokens.colors.inkBottom,
      }}
    >
      <Text
        style={{
          fontSize: 13,
          fontWeight: '600',
          color:
            snapshot.status === 'confirmed' ? tokens.colors.successForeground : tokens.colors.inkForeground,
        }}
      >
        {display}
      </Text>
    </Pressable>
  );
}
