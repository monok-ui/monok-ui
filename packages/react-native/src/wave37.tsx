import React from 'react';
import {
  computeProgressCircle,
  getCalloutSemantics,
  type CalloutTone,
  type NetworkReachabilityState,
} from '@monok-ui/core';
import { useLook } from './internal/look.js';
import { useMonokNative } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export interface RnCalloutProps {
  tone?: CalloutTone;
  title?: string;
  children?: React.ReactNode;
}

/**
 * Semantic React Native `Callout` banner using RTL-safe `borderStartWidth`
 * and `accessibilityLiveRegion` mapped from `@monok-ui/core/callout`.
 */
export function Callout({
  tone = 'info',
  title,
  children,
}: RnCalloutProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  const { colors } = useLook();
  const sem = getCalloutSemantics(tone);
  const accentColor =
    tone === 'danger'
      ? colors.dangerText
      : tone === 'warning'
        ? colors.warning
        : tone === 'success'
          ? colors.successAccent
          : colors.action;

  return (
    <View
      accessibilityRole={sem.role === 'alert' ? 'alert' : 'summary'}
      accessibilityLiveRegion={sem.ariaLive}
      data-scope="callout"
      data-tone={sem.tone}
      style={{
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 14,
        backgroundColor: colors.content,
        borderStartWidth: 3,
        borderStartColor: accentColor,
        gap: 4,
      }}
    >
      {title ? (
        <Text style={{ fontSize: 13.5, fontWeight: '700', color: colors.text }}>
          {title}
        </Text>
      ) : null}
      <View>{children}</View>
    </View>
  );
}

export interface RnDataListItem {
  id: string;
  label: string;
  value: string;
}

export interface RnDataListProps {
  items: readonly RnDataListItem[];
}

export function DataList({ items }: RnDataListProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  return (
    <View data-scope="data-list" style={{ gap: 10 }}>
      {items.map((item) => (
        <View
          key={item.id}
          style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12 }}
        >
          <Text style={{ fontSize: 12.5, fontWeight: '600', color: tokens.colors.fgSecondary }}>
            {item.label}
          </Text>
          <Text
            style={{
              fontSize: 13,
              color: tokens.colors.fgPrimary,
              fontVariant: ['tabular-nums'],
            }}
          >
            {item.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

export interface RnOfflineBannerProps {
  reachability: NetworkReachabilityState;
  isExpensive?: boolean;
  isConstrained?: boolean;
  offlineMessage?: string;
  unvalidatedMessage?: string;
  meteredMessage?: string;
}

/**
 * Compact mobile banner reflecting `MonokNetworkService` / `createNetworkStatusMachine` state.
 */
export function OfflineBanner({
  reachability,
  isExpensive = false,
  isConstrained = false,
  offlineMessage = 'You are offline. Changes stay queued locally.',
  unvalidatedMessage = 'Connected without verified internet access.',
  meteredMessage = 'Low Data Mode active — heavy media paused.',
}: RnOfflineBannerProps): React.ReactElement | null {
  if (reachability === 'online' && !isConstrained && !isExpensive) return null;
  const tone: CalloutTone =
    reachability === 'offline' ? 'danger' : reachability === 'unvalidated' ? 'warning' : 'info';
  const message =
    reachability === 'offline'
      ? offlineMessage
      : reachability === 'unvalidated'
        ? unvalidatedMessage
        : meteredMessage;
  const { Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  return (
    <Callout tone={tone}>
      <Text style={{ fontSize: 12.5, color: tokens.colors.fgPrimary }}>{message}</Text>
    </Callout>
  );
}

export interface RnProgressSummaryProps {
  value: number | null;
  min?: number;
  max?: number;
  label?: string;
}

/**
 * Accessible zero-SVG React Native scalar progress indicator backed by `computeProgressCircle`.
 */
export function ProgressMeterRow({
  value,
  min = 0,
  max = 100,
  label = 'Progress',
}: RnProgressSummaryProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const g = computeProgressCircle({ value, min, max });
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{
        min: g.min,
        max: g.max,
        now: g.valueNow,
      }}
      style={{ gap: 6 }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 12, color: tokens.colors.fgSecondary }}>{label}</Text>
        <Text style={{ fontSize: 12, fontWeight: '700', color: tokens.colors.fgPrimary }}>
          {g.indeterminate ? '…' : `${g.percent}%`}
        </Text>
      </View>
      <View
        style={{
          height: 6,
          borderRadius: 999,
          overflow: 'hidden',
          backgroundColor: tokens.colors.canvas,
        }}
      >
        <View
          style={{
            height: 6,
            borderRadius: 999,
            width: `${g.percent}%`,
            backgroundColor: tokens.colors.actionBackground,
          }}
        />
      </View>
    </View>
  );
}
