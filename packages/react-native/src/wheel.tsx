import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  applyWheelDateSelection,
  buildWheelDatePickerModel,
  findNearestEnabledWheelIndex,
  resolveWheelValue,
  type WheelColumn,
  type WheelDatePickerMode,
  type WheelItem,
  type WheelValue,
} from '@monok-ui/core';
import type { NativeStyle } from './design.js';
import { useLook } from './internal/look.js';
import { getAnimatedView } from './internal/motion.js';
import { useMonokNative } from './provider.js';
import { getRnPrimitives, type RnAnimatedValueLike } from './runtime.js';

export type { WheelColumn, WheelDatePickerMode, WheelItem, WheelValue };

const ITEM_HEIGHT = 44;
const VISIBLE_ROWS = 5;
const WHEEL_HEIGHT = ITEM_HEIGHT * VISIBLE_ROWS;
const VERTICAL_PADDING = (WHEEL_HEIGHT - ITEM_HEIGHT) / 2;

export interface WheelPickerProps {
  /** Column definitions displayed side by side. */
  columns: readonly WheelColumn[];
  /** Controlled selected value per column id. */
  value?: WheelValue;
  /** Initial selected value per column id when uncontrolled. */
  defaultValue?: WheelValue;
  /** Called with the full value map whenever a column changes. */
  onValueChange?: (value: WheelValue) => void;
  /** Disables interaction across all columns. */
  disabled?: boolean;
  /** Accessible name for the picker group. */
  'aria-label'?: string;
  /** Optional style overrides for the root container. */
  style?: NativeStyle;
}

interface WheelColumnViewProps {
  column: WheelColumn;
  activeValue: string | undefined;
  disabled: boolean;
  onCommit: (columnId: string, value: string) => void;
}

function WheelColumnView({ column, activeValue, disabled, onCommit }: WheelColumnViewProps) {
  const { View, Text, Pressable, ScrollView, Animated, Platform } = getRnPrimitives();
  const { reduceMotion } = useMonokNative();
  const look = useLook();
  const AnimatedView = getAnimatedView();
  const scrollRef = useRef<{ scrollTo?: (opts: { y: number; animated?: boolean }) => void } | null>(null);
  const snapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeIndex = Math.max(
    0,
    column.items.findIndex((item) => item.value === activeValue)
  );
  const activeItem = column.items[activeIndex];

  const offsetRef = useRef<RnAnimatedValueLike | null>(null);
  if (!offsetRef.current && Animated) {
    offsetRef.current = new Animated.Value(activeIndex * ITEM_HEIGHT);
  }
  const offset = offsetRef.current;
  const canTilt = Boolean(!reduceMotion && offset && typeof offset.interpolate === 'function');

  const scrollToIndex = useCallback(
    (index: number, animated: boolean) => {
      const targetY = index * ITEM_HEIGHT;
      scrollRef.current?.scrollTo?.({ y: targetY, animated: animated && !reduceMotion });
      offset?.setValue(targetY);
    },
    [offset, reduceMotion]
  );

  // Keep native scroll position aligned when value changes externally.
  useEffect(() => {
    scrollToIndex(activeIndex, false);
  }, [activeIndex, column.id, scrollToIndex]);

  useEffect(() => {
    return () => {
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
    };
  }, []);

  const commitIndex = useCallback(
    (rawIndex: number, direction?: -1 | 1) => {
      if (disabled) return;
      const nextIndex = findNearestEnabledWheelIndex(column.items, rawIndex, direction);
      if (nextIndex < 0) return;
      const nextItem = column.items[nextIndex];
      if (!nextItem) return;
      scrollToIndex(nextIndex, true);
      if (nextItem.value !== activeValue) onCommit(column.id, nextItem.value);
    },
    [activeValue, column.id, column.items, disabled, onCommit, scrollToIndex]
  );

  const handleScrollEnd = useCallback(
    (y: number) => {
      if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
      const rawIndex = Math.round(y / ITEM_HEIGHT);
      commitIndex(rawIndex);
    },
    [commitIndex]
  );

  const Scroller = ScrollView ?? View;

  return (
    <View
      data-scope="wheel-picker"
      data-part="column"
      role="spinbutton"
      accessibilityRole="adjustable"
      aria-label={column.label}
      accessibilityLabel={column.label}
      aria-valuenow={activeIndex}
      aria-valuemin={0}
      aria-valuemax={Math.max(0, column.items.length - 1)}
      aria-valuetext={activeItem?.label}
      aria-disabled={disabled || undefined}
      accessibilityState={{ disabled }}
      accessibilityValue={{
        min: 0,
        max: Math.max(0, column.items.length - 1),
        now: activeIndex,
        text: activeItem?.label,
      }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event: { nativeEvent: { actionName: string } }) => {
        const name = event.nativeEvent.actionName;
        if (name === 'increment') commitIndex(activeIndex + 1, 1);
        else if (name === 'decrement') commitIndex(activeIndex - 1, -1);
      }}
      style={{ flex: 1, flexDirection: 'row', alignItems: 'center', minWidth: 0, height: '100%' }}
    >
      <Scroller
        ref={scrollRef}
        data-part="list"
        role="listbox"
        aria-label={column.label}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        scrollEnabled={!disabled}
        scrollEventThrottle={16}
        nestedScrollEnabled
        style={{ flex: 1, height: WHEEL_HEIGHT }}
        contentContainerStyle={{ paddingVertical: VERTICAL_PADDING }}
        onScroll={(event: { nativeEvent?: { contentOffset?: { y?: number } } }) => {
          const y = event.nativeEvent?.contentOffset?.y;
          if (typeof y !== 'number') return;
          offset?.setValue(y);
          if (Platform.OS === 'web') {
            if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
            snapTimerRef.current = setTimeout(() => handleScrollEnd(y), 120);
          }
        }}
        onMomentumScrollEnd={(event: { nativeEvent?: { contentOffset?: { y?: number } } }) => {
          const y = event.nativeEvent?.contentOffset?.y;
          if (typeof y === 'number') handleScrollEnd(y);
        }}
        onScrollEndDrag={(event: { nativeEvent?: { contentOffset?: { y?: number } } }) => {
          const y = event.nativeEvent?.contentOffset?.y;
          if (typeof y !== 'number') return;
          if (snapTimerRef.current) clearTimeout(snapTimerRef.current);
          snapTimerRef.current = setTimeout(() => handleScrollEnd(y), 140);
        }}
      >
        {column.items.map((item, index) => {
          const selected = index === activeIndex;
          const center = index * ITEM_HEIGHT;
          const dist = Math.abs(index - activeIndex);

          const rowAnimStyle: NativeStyle = canTilt && offset?.interpolate
            ? {
                opacity: offset.interpolate({
                  inputRange: [
                    center - ITEM_HEIGHT * 3,
                    center - ITEM_HEIGHT * 2,
                    center - ITEM_HEIGHT,
                    center,
                    center + ITEM_HEIGHT,
                    center + ITEM_HEIGHT * 2,
                    center + ITEM_HEIGHT * 3,
                  ],
                  outputRange: [0.15, 0.35, 0.65, 1, 0.65, 0.35, 0.15],
                  extrapolate: 'clamp',
                }),
                transform: [
                  { perspective: 900 },
                  {
                    rotateX: offset.interpolate({
                      inputRange: [
                        center - ITEM_HEIGHT * 3,
                        center - ITEM_HEIGHT * 2,
                        center - ITEM_HEIGHT,
                        center,
                        center + ITEM_HEIGHT,
                        center + ITEM_HEIGHT * 2,
                        center + ITEM_HEIGHT * 3,
                      ],
                      outputRange: ['72deg', '48deg', '24deg', '0deg', '-24deg', '-48deg', '-72deg'],
                      extrapolate: 'clamp',
                    }),
                  },
                ],
              }
            : {
                opacity: Math.max(0.2, 1 - dist * 0.28),
              };

          return (
            <Pressable
              key={item.value}
              role="option"
              aria-selected={selected}
              aria-disabled={disabled || item.disabled || undefined}
              accessibilityState={{ selected, disabled: disabled || Boolean(item.disabled) }}
              disabled={disabled || item.disabled}
              onPress={() => commitIndex(index)}
              data-part="item"
              data-selected={selected ? 'true' : undefined}
              style={{
                height: ITEM_HEIGHT,
                paddingHorizontal: 6,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AnimatedView style={rowAnimStyle}>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 20,
                    lineHeight: 24,
                    fontWeight: selected ? '600' : '400',
                    color: item.disabled ? look.colors.muted : look.colors.text,
                    fontVariant: ['tabular-nums'],
                  }}
                >
                  {item.label}
                </Text>
              </AnimatedView>
            </Pressable>
          );
        })}
      </Scroller>
      {column.suffix ? (
        <Text
          data-part="suffix"
          style={{
            ...look.type.title,
            color: look.colors.secondary,
            paddingEnd: 8,
            flexShrink: 0,
          }}
        >
          {column.suffix}
        </Text>
      ) : null}
    </View>
  );
}

/** Multi-column snapping picker with tilt or fade distance styling and adjustable column semantics. */
export function WheelPicker({
  columns,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  'aria-label': ariaLabel,
  style,
}: WheelPickerProps) {
  const { View } = getRnPrimitives();
  const { messages } = useMonokNative();
  const look = useLook();

  const [innerValue, setInnerValue] = useState<WheelValue>(() =>
    resolveWheelValue(columns, defaultValue)
  );
  const currentValue = useMemo(
    () => resolveWheelValue(columns, value !== undefined ? value : innerValue),
    [columns, value, innerValue]
  );

  const latestValue = useRef(currentValue);
  const latestControlled = useRef(value !== undefined);
  const latestOnChange = useRef(onValueChange);
  latestValue.current = currentValue;
  latestControlled.current = value !== undefined;
  latestOnChange.current = onValueChange;

  const commit = useCallback((columnId: string, nextItemValue: string) => {
    const prev = latestValue.current;
    if (prev[columnId] === nextItemValue) return;
    const next = { ...prev, [columnId]: nextItemValue };
    if (!latestControlled.current) setInnerValue(next);
    latestOnChange.current?.(next);
  }, []);

  return (
    <View
      data-scope="wheel-picker"
      data-part="root"
      data-disabled={disabled ? 'true' : undefined}
      role="group"
      aria-label={ariaLabel ?? messages.wheelPicker}
      accessibilityLabel={ariaLabel ?? messages.wheelPicker}
      style={{
        position: 'relative',
        flexDirection: 'row',
        alignItems: 'stretch',
        justifyContent: 'center',
        height: WHEEL_HEIGHT,
        width: '100%',
        paddingHorizontal: 12,
        overflow: 'hidden',
        opacity: disabled ? 0.45 : 1,
        ...style,
      }}
    >
      <View
        pointerEvents="none"
        data-part="highlight"
        style={{
          position: 'absolute',
          start: 12,
          end: 12,
          top: VERTICAL_PADDING,
          height: ITEM_HEIGHT,
          borderRadius: 16,
          backgroundColor: look.colors.well,
        }}
      />
      {columns.map((column) => (
        <WheelColumnView
          key={column.id}
          column={column}
          activeValue={currentValue[column.id]}
          disabled={disabled}
          onCommit={commit}
        />
      ))}
    </View>
  );
}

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

/** Date, time, or combined wheel picker powered by `@monok-ui/core` locale-aware models. */
export function WheelDatePicker({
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
}: WheelDatePickerProps) {
  const { messages } = useMonokNative();
  const locale = localeOverride ?? 'en-US';
  const [innerValue, setInnerValue] = useState<string | undefined>(defaultValue);
  const activeRaw = value !== undefined ? value : innerValue;

  const model = useMemo(
    () =>
      buildWheelDatePickerModel({
        mode,
        value: activeRaw,
        locale,
        min,
        max,
        minuteStep,
        labels: {
          year: messages.year,
          month: messages.month,
          day: messages.day,
          hour: messages.hour,
          minute: messages.minute,
          dayPeriod: messages.dayPeriod,
        },
      }),
    [mode, activeRaw, locale, min, max, minuteStep, messages]
  );

  const defaultLabel =
    mode === 'time'
      ? messages.timePicker
      : mode === 'datetime'
        ? messages.dateTimePicker
        : messages.datePicker;

  const handleChange = useCallback(
    (nextWheel: WheelValue) => {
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
      columns={model.columns}
      value={model.wheelValue}
      onValueChange={handleChange}
      disabled={disabled}
      aria-label={ariaLabel ?? defaultLabel}
    />
  );
}
