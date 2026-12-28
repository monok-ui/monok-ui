'use client';

import * as React from 'react';
import { computeMeterState, type MeterInput } from '@monok-ui/core';
import { useMonokI18n } from './i18n.js';

export * from './i18n.js';

export interface MeterProps extends MeterInput {
  label?: string;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Accessible scalar gauge (`role="meter"`) following WHATWG HTML `<meter>`
 * optimum/low/high threshold semantics (strictly non-chart).
 */
export function Meter({
  value,
  min,
  max,
  low,
  high,
  optimum,
  label,
  className,
  style,
}: MeterProps): React.ReactElement {
  const { t } = useMonokI18n();
  const state = computeMeterState({ value, min, max, low, high, optimum });
  const statusLabel =
    state.status === 'optimum'
      ? t('meterOptimum')
      : state.value < state.low
        ? t('meterLow')
        : state.value > state.high
          ? t('meterHigh')
          : t('meterLow');

  return (
    <div
      role="meter"
      data-scope="meter"
      data-part="root"
      data-status={state.status}
      aria-label={label}
      aria-valuemin={state.min}
      aria-valuemax={state.max}
      aria-valuenow={state.value}
      aria-valuetext={`${state.percent}% (${statusLabel})`}
      className={className}
      style={style}
    >
      <div
        data-part="track"
        style={{
          inlineSize: '100%',
          blockSize: 8,
          borderRadius: 999,
          overflow: 'hidden',
          background: 'var(--mk-solid-surface-muted, rgba(15, 23, 42, 0.12))',
        }}
      >
        <div
          data-part="indicator"
          data-status={state.status}
          style={{
            inlineSize: `${state.percent}%`,
            blockSize: '100%',
            borderRadius: 999,
            background:
              state.status === 'optimum'
                ? 'var(--mk-solid-success, #16a34a)'
                : state.status === 'suboptimum'
                  ? 'var(--mk-solid-warning, #d97706)'
                  : 'var(--mk-solid-danger, #dc2626)',
          }}
        />
      </div>
    </div>
  );
}
