'use client';

import * as React from 'react';
import {
  applyWheelDateSelection,
  buildWheelDatePickerModel,
  type WheelDatePickerMode,
} from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { WheelPicker, type WheelPickerProps } from './wheel-picker.js';

export type { WheelDatePickerMode };

export interface WheelDatePickerProps
  extends Omit<WheelPickerProps, 'columns' | 'value' | 'defaultValue' | 'onValueChange'> {
  /** Selects date only, time only, or combined date and time wheels. */
  mode?: WheelDatePickerMode;
  /** Controlled ISO value (`YYYY-MM-DD`, `HH:mm`, or `YYYY-MM-DDTHH:mm`). */
  value?: string;
  /** Initial ISO value when uncontrolled. */
  defaultValue?: string;
  /** Called with the next normalized ISO value when any wheel changes. */
  onValueChange?: (value: string) => void;
  /** Minimum selectable ISO date/time string. */
  min?: string;
  /** Maximum selectable ISO date/time string. */
  max?: string;
  /** Interval in minutes for the minute wheel. */
  minuteStep?: number;
  /** Optional BCP-47 locale override for month names, column order, digits and hour cycle. */
  locale?: string;
}

export const WheelDatePicker = React.forwardRef<HTMLDivElement, WheelDatePickerProps>(
  function WheelDatePicker(
    {
      mode = 'date',
      value,
      defaultValue,
      onValueChange,
      min,
      max,
      minuteStep = 1,
      locale: localeOverride,
      disabled,
      'aria-label': ariaLabel,
      ...rest
    },
    ref
  ) {
    const i18n = useMonokI18n();
    const locale = localeOverride ?? i18n.locale;
    const [innerValue, setInnerValue] = React.useState<string | undefined>(defaultValue);
    const activeRaw = value !== undefined ? value : innerValue;

    const model = React.useMemo(
      () =>
        buildWheelDatePickerModel({
          mode,
          value: activeRaw,
          locale,
          min,
          max,
          minuteStep,
          labels: {
            year: i18n.messages.year,
            month: i18n.messages.month,
            day: i18n.messages.day,
            hour: i18n.messages.hour,
            minute: i18n.messages.minute,
            dayPeriod: i18n.messages.dayPeriod,
          },
        }),
      [mode, activeRaw, locale, min, max, minuteStep, i18n.messages]
    );

    const defaultLabel =
      mode === 'time'
        ? i18n.messages.timePicker
        : mode === 'datetime'
          ? i18n.messages.dateTimePicker
          : i18n.messages.datePicker;

    const handleChange = React.useCallback(
      (nextWheel: Record<string, string>) => {
        let changedCol: string | null = null;
        for (const col of model.columns) {
          if (nextWheel[col.id] !== model.wheelValue[col.id]) {
            changedCol = col.id;
            break;
          }
        }
        if (!changedCol) return;
        const selected = nextWheel[changedCol];
        if (selected === undefined) return;
        const nextIso = applyWheelDateSelection({
          mode,
          current: model.parts,
          columnId: changedCol,
          selectedValue: selected,
          is12Hour: model.is12Hour,
          min,
          max,
        });
        if (value === undefined) setInnerValue(nextIso);
        if (nextIso !== model.formattedValue) onValueChange?.(nextIso);
      },
      [model, mode, min, max, value, onValueChange]
    );

    return (
      <WheelPicker
        {...rest}
        ref={ref}
        columns={model.columns}
        value={model.wheelValue}
        onValueChange={handleChange}
        disabled={disabled}
        aria-label={ariaLabel ?? defaultLabel}
        data-scope="wheel-picker"
        data-mode={mode}
      />
    );
  }
);
