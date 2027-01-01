import React from 'react';
import {
  computeMeterState,
  type MeterInput,
} from '@monok-ui/core';
import { useLook } from './internal/look.js';
import { getRnPrimitives } from './runtime.js';

export interface RnMeterProps extends MeterInput {
  label?: string;
}

export function Meter({ value, min, max, low, high, optimum, label }: RnMeterProps): React.ReactElement {
  const { View, Text } = getRnPrimitives();
  const { colors } = useLook();
  const state = computeMeterState({ value, min, max, low, high, optimum });
  const barColor =
    state.status === 'optimum'
      ? colors.successAccent
      : state.status === 'suboptimum'
        ? colors.warning
        : colors.danger;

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
        <Text style={{ fontSize: 12, color: colors.secondary }}>
          {label}: {state.percent}%
        </Text>
      ) : null}
      <View
        style={{
          height: 8,
          width: '100%',
          borderRadius: 999,
          overflow: 'hidden',
          backgroundColor: colors.well,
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
