import React from 'react';
import {
  computeBreadcrumbItems,
  computeMeterState,
  type BreadcrumbCollapseOptions,
  type BreadcrumbItemSpec,
  type MeterInput,
} from '@monok-ui/core';
import { useMonokNative } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export interface RnMeterProps extends MeterInput {
  label?: string;
}

export function Meter({ value, min, max, low, high, optimum, label }: RnMeterProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const state = computeMeterState({ value, min, max, low, high, optimum });
  const barColor =
    state.status === 'optimum'
      ? tokens.colors.success
      : state.status === 'suboptimum'
        ? tokens.colors.warning
        : tokens.colors.danger;

  return (
    <View
      data-scope="meter"
      data-status={state.status}
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ min: state.min, max: state.max, now: state.value }}
      style={{ gap: 4 }}
    >
      {label ? (
        <Text style={{ fontSize: 12, color: tokens.colors.fgSecondary }}>
          {label}: {state.percent}%
        </Text>
      ) : null}
      <View
        style={{
          height: 8,
          width: '100%',
          borderRadius: 999,
          overflow: 'hidden',
          backgroundColor: tokens.colors.well,
        }}
      >
        <View
          style={{
            height: 8,
            width: `${state.percent}%`,
            borderRadius: 999,
            backgroundColor: barColor,
          }}
        />
      </View>
    </View>
  );
}

export interface RnBreadcrumbsProps extends BreadcrumbCollapseOptions {
  items: readonly BreadcrumbItemSpec[];
  separator?: string;
  onNavigate?: (item: BreadcrumbItemSpec) => void;
}

export function Breadcrumbs({
  items,
  maxItems,
  itemsBeforeCollapse,
  itemsAfterCollapse,
  ellipsisLabel,
  separator = '/',
  onNavigate,
}: RnBreadcrumbsProps): React.ReactElement {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const entries = computeBreadcrumbItems(items, {
    maxItems,
    itemsBeforeCollapse,
    itemsAfterCollapse,
    ellipsisLabel,
  });

  return (
    <View
      data-scope="breadcrumbs"
      style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}
    >
      {entries.map((entry, idx) => (
        <View key={entry.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {idx > 0 ? <Text style={{ color: tokens.colors.fgSecondary }}>{separator}</Text> : null}
          {entry.kind === 'ellipsis' ? (
            <Text style={{ color: tokens.colors.fgSecondary }}>{entry.label}</Text>
          ) : entry.isCurrent ? (
            <Text style={{ fontWeight: '600', color: tokens.colors.fgPrimary }}>{entry.label}</Text>
          ) : (
            <Pressable
              onPress={() => onNavigate?.({ id: entry.id, label: entry.label, href: entry.href })}
            >
              <Text style={{ color: tokens.colors.actionBackground }}>{entry.label}</Text>
            </Pressable>
          )}
        </View>
      ))}
    </View>
  );
}
