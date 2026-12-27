import React from 'react';
import {
  computeMeterState,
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
