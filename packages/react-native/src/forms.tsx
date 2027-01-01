import React, { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  createDatePickerMachine,
  createFileUploadMachine,
  createInputMachine,
  createNumberFieldMachine,
  createPinInputMachine,
  createRadioGroupMachine,
  createSliderMachine,
  createToggleGroupMachine,
  formatMessage,
  parseIsoDate,
  type DatePickerDay,
  type FileDescriptor,
  type FloatingAlign,
  type FloatingSide,
  type RadioItemSpec,
  type RejectedFile,
} from '@monok-ui/core';
import {
  CalendarIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CrossIcon,
  MinusIcon,
  PlusIcon,
  UploadIcon,
} from './internal/icons.js';
import { useLook } from './internal/look.js';
import { getAnimatedView, usePan, usePosition, useSpringStyle } from './internal/motion.js';
import { AnchoredPopup, useBackButton, usePopupStyles } from './internal/popup.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getDirection, getRnPrimitives, type RnMeasurable } from './runtime.js';

function FieldMessages({ error, description }: { error?: ReactNode; description?: ReactNode }) {
  const { Text } = getRnPrimitives();
  const look = useLook();
  return (
    <>
      {error ? (
        <Text role="alert" style={{ ...look.type.footnote, color: look.colors.dangerText }}>
          {error}
        </Text>
      ) : null}
      {description ? <Text style={look.type.footnote}>{description}</Text> : null}
    </>
  );
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 1024) return `${Math.max(0, Math.round(bytes))} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export interface NativeTextareaProps {
  /** Controlled text. */
  value?: string;
  /** Initial text when uncontrolled. */
  defaultValue?: string;
  /** Called with the new text on every change. */
  onValueChange?: (value: string) => void;
  /** Visible label above the field. */
  label?: ReactNode;
  /** Help text below the field. */
  description?: ReactNode;
  /** Error text below the field. Also marks the field invalid. */
  error?: ReactNode;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
  /** Grows with its content. */
  autoResize?: boolean;
  /** Minimum number of visible lines. */
  rows?: number;
  /** Longest text allowed. Also shows how much of it is used. */
  maxLength?: number;
  /** Hint shown while empty. */
  placeholder?: string;
  /** Blocks editing and interaction. */
  disabled?: boolean;
  /** Keeps the text visible but fixed. */
  readOnly?: boolean;
  /** Marks the field as required for assistive tech. */
  required?: boolean;
  /** Called when the field loses focus. */
  onBlur?: () => void;
  /** Name for screen readers when there is no visible label. */
  'aria-label'?: string;
  /** Extra props forwarded to the underlying `TextInput`. */
  inputProps?: Record<string, unknown>;
}

/** Multi-line text input matching `Input` and `Select` field styles. */
export function Textarea({
  value,
  defaultValue,
  onValueChange,
  label,
  description,
  error,
  invalid,
  autoResize = true,
  rows = 3,
  maxLength,
  placeholder,
  disabled,
  readOnly,
  required,
  onBlur,
  'aria-label': ariaLabel,
  inputProps,
}: NativeTextareaProps) {
  const { View, Text, TextInput } = getRnPrimitives();
  const { tokens, nativeDesign } = useMonokNative();
  const look = useLook();
  const minHeight = Math.max(84, rows * 22 + 24);
  const [contentHeight, setContentHeight] = useState(minHeight);
  const [snapshot, send] = useRnMachine(createInputMachine, {
    value,
    defaultValue,
    disabled,
    readOnly,
    required,
    maxLength,
    invalid: invalid || Boolean(error),
    onValueChange,
  });
  const styles = useMemo(
    () =>
      nativeDesign.input(tokens, {
        focused: snapshot.focused,
        invalid: snapshot.invalid,
        disabled: snapshot.disabled,
      }),
    [nativeDesign, tokens, snapshot.focused, snapshot.invalid, snapshot.disabled]
  );
  const Control = TextInput ?? Text;
  const fieldHeight = autoResize ? Math.max(minHeight, contentHeight) : minHeight;
  const name = typeof label === 'string' ? label : ariaLabel ?? placeholder;

  return (
    <View data-scope="textarea" data-part="root" style={styles.rootStyle}>
      {label ? <Text style={styles.labelStyle}>{label}</Text> : null}
      <View
        data-part="field"
        style={{
          ...styles.fieldStyle,
          height: undefined,
          minHeight: fieldHeight,
          paddingVertical: 10,
          alignItems: 'stretch',
        }}
      >
        <Control
          {...inputProps}
          data-part="control"
          multiline
          textAlignVertical="top"
          accessibilityLabel={name}
          aria-label={name}
          aria-invalid={snapshot.invalid || undefined}
          aria-required={required || undefined}
          selectionColor={look.colors.accent}
          accessibilityHint={typeof error === 'string' ? error : typeof description === 'string' ? description : undefined}
          value={snapshot.value}
          maxLength={maxLength}
          placeholder={placeholder}
          placeholderTextColor={look.colors.muted}
          editable={!snapshot.disabled && !snapshot.readOnly}
          onFocus={() => send({ type: 'FOCUS' })}
          onBlur={() => {
            send({ type: 'BLUR' });
            onBlur?.();
          }}
          onChangeText={(text: string) => send({ type: 'CHANGE', value: text })}
          onContentSizeChange={(e: { nativeEvent?: { contentSize?: { height?: number } } }) => {
            const next = e.nativeEvent?.contentSize?.height;
            if (autoResize && typeof next === 'number' && Number.isFinite(next)) {
              setContentHeight(Math.ceil(next + 20));
            }
          }}
          style={{
            ...styles.inputStyle,
            height: undefined,
            minHeight: Math.max(44, fieldHeight - 20),
            textAlignVertical: 'top',
            outlineWidth: 0,
          }}
        />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
        <View style={{ flex: 1, gap: 2 }}>
          <FieldMessages error={error} description={description} />
        </View>
        {maxLength !== undefined ? (
          <Text data-part="count" style={{ ...look.type.caption, fontVariant: ['tabular-nums'] }}>
            {snapshot.value.length} / {maxLength}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

export interface NativeRadioOption {
  /** Identifies the option. */
  value: string;
  /** Text next to the radio button. */
  label: ReactNode;
  /** Second line under the label. */
  description?: ReactNode;
  /** Shows the option, but it cannot be selected. */
  disabled?: boolean;
}

export interface NativeRadioGroupProps {
  /** Options in order. */
  items: NativeRadioOption[];
  /** Controlled selected value. */
  value?: string;
  /** Initially selected value. Without it, nothing is selected. */
  defaultValue?: string;
  /** Called with the selected value. */
  onValueChange?: (value: string) => void;
  /** Visible name of the group. */
  label?: ReactNode;
  /** Help text below the options. */
  description?: ReactNode;
  /** Error text below the options. Also marks the group invalid. */
  error?: ReactNode;
  /** Column or row of options. */
  orientation?: 'vertical' | 'horizontal';
  /** Blocks every option. */
  disabled?: boolean;
  /** Tells screen readers a selection is required. */
  required?: boolean;
  /** Name for screen readers when there is no visible label. */
  'aria-label'?: string;
}

function RadioDot({ checked, disabled }: { checked: boolean; disabled: boolean }) {
  const { View } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const look = useLook();
  const AnimatedView = getAnimatedView();
  const dotStyle = useSpringStyle(
    {
      width: 8,
      height: 8,
      borderRadius: look.radii.pill,
      backgroundColor: look.colors.onAction,
      transform: [{ scale: checked ? 1 : 0 }],
    },
    tokens.motion.thumb?.rn
  );
  return (
    <View
      style={{
        width: 22,
        height: 22,
        borderRadius: look.radii.pill,
        borderWidth: checked ? 0 : 1.5,
        borderColor: look.colors.track,
        backgroundColor: checked ? look.colors.action : look.colors.content,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: disabled ? 0.5 : 1,
        marginTop: 1,
      }}
    >
      <AnimatedView style={dotStyle} />
    </View>
  );
}

/** Single-choice list of radio buttons backed by `createRadioGroupMachine`. */
export function RadioGroup({
  items,
  value,
  defaultValue,
  onValueChange,
  label,
  description,
  error,
  orientation = 'vertical',
  disabled,
  required,
  'aria-label': ariaLabel,
}: NativeRadioGroupProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { haptics } = useMonokNative();
  const look = useLook();
  const specs = useMemo(() => items.map(({ value: v, disabled: d }) => ({ value: v, disabled: d })), [items]);
  const [snapshot, send] = useRnMachine(createRadioGroupMachine, {
    items: specs,
    value,
    defaultValue,
    onValueChange,
    disabled,
    autoSelect: false,
  });
  const groupName = typeof label === 'string' ? label : ariaLabel;

  return (
    <View data-scope="radio-group" data-part="root" style={{ gap: 8 }}>
      {label ? <Text style={{ ...look.type.callout, fontWeight: '600', color: look.colors.text }}>{label}</Text> : null}
      <View
        role="radiogroup"
        accessibilityRole="radiogroup"
        aria-label={groupName}
        aria-required={required || undefined}
        accessibilityState={{ disabled: snapshot.disabled }}
        data-part="list"
        data-orientation={orientation}
        style={{
          flexDirection: orientation === 'horizontal' ? 'row' : 'column',
          flexWrap: orientation === 'horizontal' ? 'wrap' : 'nowrap',
          gap: orientation === 'horizontal' ? 16 : 2,
        }}
      >
        {items.map((item) => {
          const checked = snapshot.value === item.value;
          const off = snapshot.disabled || Boolean(item.disabled);
          return (
            <Pressable
              key={item.value}
              role="radio"
              accessibilityRole="radio"
              aria-checked={checked}
              aria-disabled={off || undefined}
              accessibilityState={{ checked, disabled: off }}
              disabled={off}
              onPress={() => {
                haptics?.selection?.();
                send({ type: 'SELECT', value: item.value });
              }}
              data-part="item"
              data-state={checked ? 'checked' : 'unchecked'}
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                gap: 10,
                minHeight: 44,
                paddingVertical: 10,
                opacity: off ? 0.5 : 1,
              }}
            >
              <RadioDot checked={checked} disabled={off} />
              <View style={{ flexShrink: 1, gap: 2 }}>
                <Text style={{ ...look.type.body, fontSize: 15, lineHeight: 22 }}>{item.label}</Text>
                {item.description ? <Text style={look.type.footnote}>{item.description}</Text> : null}
              </View>
            </Pressable>
          );
        })}
      </View>
      <FieldMessages error={error} description={description} />
    </View>
  );
}

export interface NativeSliderProps {
  /** Controlled value. */
  value?: number;
  /** Initial value when uncontrolled. Defaults to `min`. */
  defaultValue?: number;
  /** Called while the value changes. */
  onValueChange?: (value: number) => void;
  /** Called once when the user lets go. */
  onValueCommit?: (value: number) => void;
  /** Lowest value. */
  min?: number;
  /** Highest value. */
  max?: number;
  /** Size of one step. */
  step?: number;
  /** Visible label above the slider. */
  label?: ReactNode;
  /** Help text below the slider. */
  description?: ReactNode;
  /** Shows the value next to the label. */
  showValue?: boolean;
  /** Text of the value, on screen and for screen readers. */
  formatValue?: (value: number) => string;
  /** Blocks dragging and tapping. */
  disabled?: boolean;
  /** Keeps the value visible but fixed. */
  readOnly?: boolean;
  /** Name for screen readers when there is no visible label. */
  'aria-label'?: string;
}

const THUMB_WIDTH = 34;
const THUMB_HEIGHT = 22;

/** Continuous or stepped slider where the thumb follows the finger directly via `usePan`. */
export function Slider({
  value,
  defaultValue,
  onValueChange,
  onValueCommit,
  min = 0,
  max = 100,
  step = 1,
  label,
  description,
  showValue = false,
  formatValue,
  disabled,
  readOnly,
  'aria-label': ariaLabel,
}: NativeSliderProps) {
  const { View, Text, Pressable } = getRnPrimitives();
  const { tokens, haptics } = useMonokNative();
  const look = useLook();
  const AnimatedView = getAnimatedView();
  const [trackWidth, setTrackWidth] = useState(240);
  const [held, setHeld] = useState(false);
  const [snapshot, send] = useRnMachine(createSliderMachine, {
    value,
    defaultValue,
    min,
    max,
    step,
    disabled,
    readOnly,
    onValueChange,
    onValueCommit,
  });

  const usable = Math.max(1, trackWidth - THUMB_WIDTH);
  const position = usePosition(snapshot.ratio * usable);
  // The fill ends under the middle of the thumb.
  const fillAt = (px: number) => (px + THUMB_WIDTH / 2) / trackWidth;
  const fillScale = usePosition(fillAt(snapshot.ratio * usable));
  const dragStartPx = useRef(0);
  const locked = snapshot.disabled || snapshot.readOnly;

  useEffect(() => {
    if (!held) {
      position.settle(snapshot.ratio * usable);
      fillScale.settle(fillAt(snapshot.ratio * usable));
    }
  }, [snapshot.ratio, usable, held, position, fillScale]);

  const ratioToValue = (ratio: number) => {
    const clamped = Math.min(1, Math.max(0, ratio));
    return snapshot.min + clamped * (snapshot.max - snapshot.min);
  };

  const pan = usePan({
    axis: 'x',
    shouldStart: () => !locked,
    onStart: () => {
      dragStartPx.current = snapshot.ratio * usable;
      setHeld(true);
      haptics?.impactLight?.();
    },
    onMove: (distance) => {
      if (locked) return;
      const nextPx = Math.min(usable, Math.max(0, dragStartPx.current + distance));
      position.set(nextPx);
      fillScale.set(fillAt(nextPx));
      send({ type: 'SET', value: ratioToValue(nextPx / usable) });
    },
    onEnd: (distance) => {
      setHeld(false);
      if (locked) return;
      const nextRatio = Math.min(1, Math.max(0, (dragStartPx.current + distance) / usable));
      send({ type: 'SET', value: ratioToValue(nextRatio), commit: true });
    },
  });

  const thumbScaleStyle = useSpringStyle(
    { transform: [{ scale: held ? 1.35 : 1 }] },
    tokens.motion.thumb?.rn ?? tokens.motion.press?.rn
  );
  const text = formatValue ? formatValue(snapshot.value) : String(snapshot.value);
  const name = typeof label === 'string' ? label : ariaLabel;

  return (
    <View
      data-scope="slider"
      data-part="field"
      data-disabled={snapshot.disabled ? 'true' : undefined}
      style={{ gap: 6, opacity: snapshot.disabled ? 0.5 : 1 }}
    >
      {label || showValue ? (
        <View data-part="header" style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
          {label ? <Text style={{ ...look.type.callout, fontWeight: '600', color: look.colors.text }}>{label}</Text> : <View />}
          {showValue ? (
            <Text data-part="value" style={{ ...look.type.footnote, fontVariant: ['tabular-nums'] }}>
              {text}
            </Text>
          ) : null}
        </View>
      ) : null}
      <View
        {...pan}
        role="slider"
        accessibilityRole="adjustable"
        aria-label={name}
        aria-valuemin={snapshot.min}
        aria-valuemax={snapshot.max}
        aria-valuenow={snapshot.value}
        aria-valuetext={text}
        aria-disabled={snapshot.disabled || undefined}
        accessibilityState={{ disabled: snapshot.disabled }}
        accessibilityValue={{ min: snapshot.min, max: snapshot.max, now: snapshot.value, text }}
        accessibilityActions={[
          { name: 'increment', label: '+' },
          { name: 'decrement', label: '-' },
        ]}
        onAccessibilityAction={(e: { nativeEvent?: { actionName?: string } }) => {
          const action = e.nativeEvent?.actionName;
          if (action === 'increment') send({ type: 'STEP', direction: 'inc' });
          else if (action === 'decrement') send({ type: 'STEP', direction: 'dec' });
        }}
        onLayout={(e: { nativeEvent: { layout: { width: number } } }) => {
          const w = e.nativeEvent.layout.width;
          if (w > 0) setTrackWidth(w);
        }}
        style={{ height: 44, justifyContent: 'center' }}
      >
        <Pressable
          disabled={locked}
          onPress={(e: { nativeEvent?: { locationX?: number } }) => {
            const x = e.nativeEvent?.locationX;
            if (typeof x !== 'number' || locked) return;
            const fromStart = getDirection() < 0 ? trackWidth - x : x;
            const nextRatio = Math.min(1, Math.max(0, (fromStart - THUMB_WIDTH / 2) / usable));
            haptics?.selection?.();
            send({ type: 'SET', value: ratioToValue(nextRatio), commit: true });
          }}
          style={{ height: 44, justifyContent: 'center' }}
        >
          <View
            data-part="track"
            style={{
              height: 6,
              borderRadius: look.radii.pill,
              backgroundColor: look.colors.track,
              overflow: 'hidden',
            }}
          >
            <AnimatedView
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 0,
                bottom: 0,
                start: 0,
                end: 0,
                borderRadius: look.radii.pill,
                backgroundColor: look.colors.accent,
                transformOrigin: getDirection() < 0 ? 'right center' : 'left center',
                transform: [{ scaleX: fillScale.value }],
              }}
            />
          </View>
          <AnimatedView
            pointerEvents="none"
            data-part="thumb"
            style={{
              position: 'absolute',
              start: 0,
              width: THUMB_WIDTH,
              height: THUMB_HEIGHT,
              transform: [{ translateX: position.along }],
            }}
          >
            <AnimatedView
              style={{
                width: THUMB_WIDTH,
                height: THUMB_HEIGHT,
                borderRadius: look.radii.pill,
                backgroundColor: look.colors.knob,
                borderWidth: 0.5,
                borderColor: look.colors.hairline,
                shadowColor: '#000000',
                shadowOpacity: 0.16,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 2 },
                elevation: 3,
                ...thumbScaleStyle,
              }}
            />
          </AnimatedView>
        </Pressable>
      </View>
      <FieldMessages description={description} />
    </View>
  );
}

export interface NativePinInputProps {
  /** Number of characters. */
  length?: number;
  /** Controlled characters. */
  value?: string;
  /** Initial characters when uncontrolled. */
  defaultValue?: string;
  /** Called with the characters on every change. */
  onValueChange?: (value: string) => void;
  /** Called once all characters are filled in. */
  onComplete?: (value: string) => void;
  /** Accepts digits only, and opens the number keyboard on devices. */
  numericOnly?: boolean;
  /** Hides the characters. */
  mask?: boolean;
  /** Visible label above the cells. */
  label?: ReactNode;
  /** Help text below the field. */
  description?: ReactNode;
  /** Error text below the field. Also marks the field invalid. */
  error?: ReactNode;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
  /** Blocks editing. */
  disabled?: boolean;
  /** Keeps the code visible but fixed. */
  readOnly?: boolean;
  /** Marks the field as required for assistive tech. */
  required?: boolean;
  /** Name for screen readers when there is no visible label. */
  'aria-label'?: string;
}

/** Verification code input using a single real `TextInput` layered over visual digit cells. */
export function PinInput({
  length = 6,
  value,
  defaultValue,
  onValueChange,
  onComplete,
  numericOnly = true,
  mask = false,
  label,
  description,
  error,
  invalid,
  disabled,
  readOnly,
  required,
  'aria-label': ariaLabel,
}: NativePinInputProps) {
  const { View, Text, TextInput } = getRnPrimitives();
  const { tokens, nativeDesign } = useMonokNative();
  const look = useLook();
  const [focused, setFocused] = useState(false);
  const [snapshot, send] = useRnMachine(createPinInputMachine, {
    length,
    value,
    defaultValue,
    numericOnly,
    disabled,
    readOnly,
    onValueChange,
    onComplete,
  });
  const isInvalid = Boolean(invalid || error);
  const fieldStyles = useMemo(
    () => nativeDesign.input(tokens, { focused: false, invalid: isInvalid, disabled: snapshot.disabled }),
    [nativeDesign, tokens, isInvalid, snapshot.disabled]
  );
  const Control = TextInput ?? Text;
  const name = typeof label === 'string' ? label : ariaLabel;

  return (
    <View data-scope="pin-input" data-part="root" style={{ gap: 6, opacity: snapshot.disabled ? 0.5 : 1 }}>
      {label ? <Text style={fieldStyles.labelStyle}>{label}</Text> : null}
      <View
        data-part="field"
        data-invalid={isInvalid ? 'true' : undefined}
        style={{ position: 'relative', flexDirection: 'row', alignSelf: 'flex-start', gap: 8, maxWidth: '100%' }}
      >
        <Control
          data-part="control"
          accessibilityLabel={name}
          aria-label={name}
          aria-invalid={isInvalid || undefined}
          aria-required={required || undefined}
          value={snapshot.value}
          maxLength={snapshot.length}
          editable={!snapshot.disabled && !snapshot.readOnly}
          keyboardType={numericOnly ? 'number-pad' : 'default'}
          autoComplete="one-time-code"
          caretHidden
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChangeText={(text: string) => {
            if (text.length === 0) send({ type: 'CLEAR' });
            else send({ type: 'PASTE', text, index: 0 });
          }}
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            start: 0,
            end: 0,
            zIndex: 1,
            opacity: 0.01,
            color: 'transparent',
            backgroundColor: 'transparent',
          }}
        />
        {snapshot.cells.map((cell, index) => {
          const active = focused && index === snapshot.activeIndex;
          return (
            <View
              key={index}
              pointerEvents="none"
              data-part="cell"
              data-active={active ? 'true' : undefined}
              style={{
                width: 44,
                height: 52,
                borderRadius: look.radii.control,
                borderWidth: active ? 2 : 1,
                borderColor: isInvalid
                  ? look.colors.dangerText
                  : active
                    ? look.colors.accent
                    : (fieldStyles.fieldStyle.borderColor ?? look.colors.hairline),
                backgroundColor: fieldStyles.fieldStyle.backgroundColor ?? look.colors.content,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 22, fontWeight: '600', color: look.colors.text, fontVariant: ['tabular-nums'] }}>
                {cell && mask ? '•' : cell}
              </Text>
            </View>
          );
        })}
      </View>
      <FieldMessages error={error} description={description} />
    </View>
  );
}

export interface NativeToggleOption {
  /** Identifies the button. */
  value: string;
  /** Text or icon of the button. */
  label: ReactNode;
  /** Name for screen readers, needed when `label` is only an icon. */
  'aria-label'?: string;
  /** Shows the button, but it cannot be pressed. */
  disabled?: boolean;
}

export interface NativeToggleGroupProps {
  /** Buttons in order. */
  items: NativeToggleOption[];
  /** Controlled pressed values. */
  value?: string[];
  /** Initially pressed values when uncontrolled. */
  defaultValue?: string[];
  /** Called with all pressed values. */
  onValueChange?: (value: string[]) => void;
  /** Lets several buttons stay pressed. */
  multiple?: boolean;
  /** Keeps at least one button pressed. */
  required?: boolean;
  /** Blocks every button. */
  disabled?: boolean;
  /** Name of the group for screen readers. */
  label?: string;
  /** Alias for `label`. */
  'aria-label'?: string;
}

/** Row of pressable toggles supporting single or multiple selection. */
export function ToggleGroup({
  items,
  value,
  defaultValue,
  onValueChange,
  multiple,
  required,
  disabled,
  label,
  'aria-label': ariaLabel,
}: NativeToggleGroupProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { haptics } = useMonokNative();
  const look = useLook();
  const [snapshot, send] = useRnMachine(createToggleGroupMachine, {
    value,
    defaultValue,
    onValueChange,
    multiple,
    required,
    disabled,
  });

  return (
    <View
      role="group"
      aria-label={label ?? ariaLabel}
      data-scope="toggle-group"
      data-part="root"
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignSelf: 'flex-start',
        gap: 2,
        padding: 3,
        borderRadius: look.radii.control,
        backgroundColor: look.colors.well,
      }}
    >
      {items.map((item) => {
        const pressed = snapshot.value.includes(item.value);
        const off = snapshot.disabled || Boolean(item.disabled);
        return (
          <Pressable
            key={item.value}
            role="button"
            accessibilityRole="button"
            aria-label={item['aria-label']}
            aria-pressed={pressed}
            aria-disabled={off || undefined}
            accessibilityState={{ disabled: off }}
            disabled={off}
            hitSlop={4}
            onPress={() => {
              haptics?.selection?.();
              send({ type: 'TOGGLE', value: item.value });
            }}
            data-part="item"
            data-state={pressed ? 'on' : 'off'}
            style={{
              minWidth: 44,
              minHeight: 38,
              paddingHorizontal: 14,
              borderRadius: Math.max(4, look.radii.control - 3),
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: pressed ? look.colors.segment : 'transparent',
              opacity: off ? 0.45 : 1,
            }}
          >
            {typeof item.label === 'string' ? (
              <Text style={{ fontSize: 14, fontWeight: pressed ? '600' : '500', color: look.colors.text }}>
                {item.label}
              </Text>
            ) : (
              item.label
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export interface NativeDatePickerProps {
  /** Controlled day as `YYYY-MM-DD`. `null` means empty. */
  value?: string | null;
  /** Initial day when uncontrolled. */
  defaultValue?: string | null;
  /** Called with the chosen day. */
  onValueChange?: (value: string | null) => void;
  /** Called when the calendar opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** First day that can be chosen, as `YYYY-MM-DD`. */
  min?: string;
  /** Last day that can be chosen, as `YYYY-MM-DD`. */
  max?: string;
  /** Returns true for a day that cannot be chosen. */
  isDateDisabled?: (date: string) => boolean;
  /** First day of the week. 0 is Sunday. */
  weekStart?: number;
  /** Text while no day is chosen. */
  placeholder?: string;
  /** Visible label above the field. */
  label?: ReactNode;
  /** Help text below the field. */
  description?: ReactNode;
  /** Error text below the field. Also marks the field invalid. */
  error?: ReactNode;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
  /** Blocks opening the calendar. */
  disabled?: boolean;
  /** Keeps the day visible but fixed. */
  readOnly?: boolean;
  /** Marks the field as required for assistive tech. */
  required?: boolean;
  /** Preferred side of the calendar popup. */
  side?: FloatingSide;
  /** Alignment along the field. */
  align?: FloatingAlign;
  /** Name for screen readers when there is no visible label. */
  'aria-label'?: string;
}

function formatMonthTitle(year: number, month: number): string {
  try {
    return new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      new Date(Date.UTC(year, month, 1))
    );
  } catch {
    return `${year}-${String(month + 1).padStart(2, '0')}`;
  }
}

function formatDayLabel(iso: string): string {
  try {
    const { year, month, day } = parseIsoDate(iso);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month, day)));
  } catch {
    return iso;
  }
}

function getWeekdayLabels(weekStart: number): string[] {
  const base = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  return Array.from({ length: 7 }, (_, i) => base[(weekStart + i) % 7]!);
}

/** Date field that opens a month calendar in `AnchoredPopup`, backed by `createDatePickerMachine`. */
export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  onOpenChange,
  min,
  max,
  isDateDisabled,
  weekStart = 0,
  placeholder,
  label,
  description,
  error,
  invalid,
  disabled,
  readOnly,
  required,
  side = 'bottom',
  align = 'start',
  'aria-label': ariaLabel,
}: NativeDatePickerProps) {
  const { View, Pressable, Text, Platform } = getRnPrimitives();
  const { messages, haptics } = useMonokNative();
  const styles = usePopupStyles();
  const look = useLook();
  const anchorRef = useRef<RnMeasurable | null>(null);
  const [snapshot, send] = useRnMachine(createDatePickerMachine, {
    value,
    defaultValue,
    onValueChange,
    onOpenChange,
    min,
    max,
    isDateDisabled,
    weekStart,
    today: todayIso(),
    disabled,
    readOnly,
  });
  const close = () => send({ type: 'CLOSE' });
  useBackButton(snapshot.open, close);
  const weekdays = useMemo(() => getWeekdayLabels(weekStart), [weekStart]);
  const isInvalid = Boolean(invalid || error);
  const name = typeof label === 'string' ? label : ariaLabel;
  const shown = snapshot.value ? formatDayLabel(snapshot.value) : placeholder ?? messages.chooseDate;

  return (
    <View data-scope="date-picker" data-part="root" style={{ gap: 6 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        ref={anchorRef}
        role="combobox"
        accessibilityRole="button"
        aria-label={name}
        aria-expanded={snapshot.open}
        aria-required={required || undefined}
        aria-invalid={isInvalid || undefined}
        aria-disabled={snapshot.disabled || undefined}
        accessibilityState={{ expanded: snapshot.open, disabled: snapshot.disabled }}
        // The name hides the text inside from screen readers on devices.
        accessibilityValue={Platform.OS === 'web' ? undefined : { text: shown }}
        disabled={snapshot.disabled}
        onPress={() => send({ type: 'TOGGLE' })}
        data-part="trigger"
        style={{
          ...styles.trigger,
          ...(snapshot.open ? styles.triggerOpen : undefined),
          ...(isInvalid ? styles.triggerInvalid : undefined),
          opacity: snapshot.disabled ? 0.5 : 1,
        }}
      >
        <Text
          numberOfLines={1}
          style={{
            ...styles.rowText,
            flex: 1,
            color: snapshot.value ? look.colors.text : look.colors.muted,
          }}
        >
          {shown}
        </Text>
        <CalendarIcon color={look.colors.secondary} size={16} />
      </Pressable>
      <FieldMessages error={error} description={description} />
      {snapshot.open ? (
        <AnchoredPopup
          anchorRef={anchorRef}
          side={side}
          align={align}
          sideOffset={6}
          onDismiss={close}
          dismissLabel={messages.close}
          panelProps={{ role: 'dialog', 'aria-label': messages.datePicker, style: { padding: 14, width: 312 } }}
        >
          {() => (
            <View style={{ gap: 8 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Pressable
                  role="button"
                  aria-label={messages.previousMonth}
                  disabled={!snapshot.canGoBack}
                  onPress={() => send({ type: 'MOVE', to: 'previous-month' })}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: look.radii.pill,
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: snapshot.canGoBack ? 1 : 0.35,
                  }}
                >
                  <ChevronLeftIcon color={look.colors.text} size={14} />
                </Pressable>
                <Text style={look.type.title}>{formatMonthTitle(snapshot.year, snapshot.month)}</Text>
                <Pressable
                  role="button"
                  aria-label={messages.nextMonth}
                  disabled={!snapshot.canGoForward}
                  onPress={() => send({ type: 'MOVE', to: 'next-month' })}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: look.radii.pill,
                    alignItems: 'center',
                    justifyContent: 'center',
                    opacity: snapshot.canGoForward ? 1 : 0.35,
                  }}
                >
                  <ChevronRightIcon color={look.colors.text} size={14} />
                </Pressable>
              </View>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                {weekdays.map((day) => (
                  <Text key={day} style={{ ...look.type.caption, width: 40, textAlign: 'center', fontWeight: '600' }}>
                    {day}
                  </Text>
                ))}
              </View>
              <View role="grid" style={{ gap: 2 }}>
                {snapshot.weeks.map((week, row) => (
                  <View key={row} role="row" style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    {week.map((day: DatePickerDay) => (
                      <Pressable
                        key={day.date}
                        role="gridcell"
                        aria-label={formatDayLabel(day.date)}
                        aria-selected={day.selected}
                        aria-disabled={day.disabled || undefined}
                        accessibilityState={{ selected: day.selected, disabled: day.disabled }}
                        disabled={day.disabled}
                        onPress={() => {
                          haptics?.selection?.();
                          send({ type: 'SELECT', date: day.date });
                        }}
                        style={{
                          width: 40,
                          height: 40,
                          borderRadius: look.radii.pill,
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: day.selected ? look.colors.action : 'transparent',
                          borderWidth: day.today && !day.selected ? 1.5 : 0,
                          borderColor: look.colors.accent,
                          opacity: day.disabled ? 0.35 : 1,
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 15,
                            fontWeight: day.selected || day.today ? '600' : '400',
                            fontVariant: ['tabular-nums'],
                            color: day.selected
                              ? look.colors.onAction
                              : day.outside
                                ? look.colors.muted
                                : look.colors.text,
                          }}
                        >
                          {day.day}
                        </Text>
                      </Pressable>
                    ))}
                  </View>
                ))}
              </View>
            </View>
          )}
        </AnchoredPopup>
      ) : null}
    </View>
  );
}

export interface FileUploadPickedFile extends FileDescriptor {
  /** Upload progress between 0 and 100. */
  progress?: number;
}

export interface NativeFileUploadProps {
  /** Opens the host app's file picker and returns selected files. */
  onPick?: () => Promise<FileUploadPickedFile[]> | FileUploadPickedFile[];
  /** Called with all chosen files after every change. */
  onFilesChange?: (files: FileUploadPickedFile[]) => void;
  /** Called with the files that were turned away, and why. */
  onReject?: (rejected: RejectedFile[]) => void;
  /** Accepted types, such as `.pdf` or `image/*`. */
  accept?: string[];
  /** Largest size of one file, in bytes. */
  maxSize?: number;
  /** How many files can be chosen. One by default. */
  maxFiles?: number;
  /** Optional upload progress map keyed by file `id` (0..100). */
  progress?: Record<string, number>;
  /** Visible label above the picker button. */
  label?: ReactNode;
  /** Custom content inside the picker button. */
  children?: ReactNode;
  /** Help text below the field. */
  description?: ReactNode;
  /** Error text below the field. Rejected files are reported here automatically. */
  error?: ReactNode;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
  /** Blocks adding or removing files. */
  disabled?: boolean;
  /** Marks the field as required for assistive tech. */
  required?: boolean;
  /** Name for screen readers when there is no visible label. */
  'aria-label'?: string;
}

/** File picker button with validation, file list, per-file progress bar, and remove buttons. */
export function FileUpload({
  onPick,
  onFilesChange,
  onReject,
  accept,
  maxSize,
  maxFiles = 1,
  progress,
  label,
  children,
  description,
  error,
  invalid,
  disabled,
  required,
  'aria-label': ariaLabel,
}: NativeFileUploadProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens, nativeDesign, messages, haptics } = useMonokNative();
  const look = useLook();
  const [rejected, setRejected] = useState<RejectedFile[]>([]);
  const [meta, setMeta] = useState<Record<string, FileUploadPickedFile>>({});
  const [snapshot, send] = useRnMachine(createFileUploadMachine, {
    accept,
    maxSizeBytes: maxSize,
    maxFiles,
    disabled,
    onFilesChange: (files) => {
      setRejected([]);
      onFilesChange?.(files.map((f) => ({ ...f, progress: meta[f.id]?.progress })));
    },
    onReject: (files) => {
      setRejected(files);
      onReject?.(files);
    },
  });
  const fieldStyles = useMemo(
    () => nativeDesign.input(tokens, { focused: false, invalid: Boolean(invalid || error || rejected.length), disabled: snapshot.disabled }),
    [nativeDesign, tokens, invalid, error, rejected.length, snapshot.disabled]
  );

  const reasons = { type: 'fileWrongType', size: 'fileTooLarge', count: 'tooManyFiles' } as const;
  const problem = rejected[0] ? formatMessage(messages[reasons[rejected[0].reason]], { label: rejected[0].name }) : null;
  const shownError = error ?? problem;
  const isInvalid = Boolean(invalid || shownError);

  const handlePick = async () => {
    if (snapshot.disabled || !onPick) return;
    const picked = await onPick();
    if (!picked || picked.length === 0) return;
    setMeta((prev) => {
      const next = { ...prev };
      for (const file of picked) next[file.id] = file;
      return next;
    });
    haptics?.selection?.();
    send({ type: 'ADD_FILES', files: picked });
  };

  return (
    <View data-scope="file-upload" data-part="root" style={{ gap: 6, opacity: snapshot.disabled ? 0.5 : 1 }}>
      {label ? <Text style={fieldStyles.labelStyle}>{label}</Text> : null}
      <Pressable
        role="button"
        accessibilityRole="button"
        aria-label={ariaLabel}
        aria-required={required || undefined}
        aria-invalid={isInvalid || undefined}
        accessibilityState={{ disabled: snapshot.disabled }}
        disabled={snapshot.disabled}
        onPress={() => void handlePick()}
        data-part="dropzone"
        style={{
          minHeight: 96,
          padding: 16,
          borderRadius: look.radii.inner,
          borderWidth: 1.5,
          borderStyle: 'dashed',
          borderColor: isInvalid ? look.colors.dangerText : look.colors.track,
          backgroundColor: fieldStyles.fieldStyle.backgroundColor ?? look.colors.content,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
        }}
      >
        <UploadIcon color={look.colors.actionText} size={20} />
        {children ?? (
          <Text style={{ ...look.type.callout, color: look.colors.actionText, fontWeight: '600' }}>
            {messages.chooseFiles}
          </Text>
        )}
      </Pressable>
      {snapshot.files.length > 0 ? (
        <View data-part="list" style={{ gap: 6 }}>
          {snapshot.files.map((file) => {
            const pct = progress?.[file.id] ?? meta[file.id]?.progress;
            return (
              <View
                key={file.id}
                data-part="item"
                style={{
                  gap: 6,
                  paddingVertical: 8,
                  paddingStart: 14,
                  paddingEnd: 6,
                  borderRadius: look.radii.control,
                  backgroundColor: look.colors.well,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text numberOfLines={1} style={{ ...look.type.callout, flex: 1, color: look.colors.text }}>
                    {file.name}
                  </Text>
                  <Text style={{ ...look.type.footnote, fontVariant: ['tabular-nums'] }}>
                    {formatBytes(file.size)}
                  </Text>
                  <Pressable
                    role="button"
                    accessibilityRole="button"
                    aria-label={formatMessage(messages.removeItem, { label: file.name })}
                    disabled={snapshot.disabled}
                    hitSlop={8}
                    onPress={() => {
                      haptics?.selection?.();
                      send({ type: 'REMOVE_FILE', id: file.id });
                    }}
                    style={{
                      width: 36,
                      height: 36,
                      borderRadius: look.radii.pill,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <CrossIcon color={look.colors.secondary} size={12} />
                  </Pressable>
                </View>
                {typeof pct === 'number' ? (
                  <View style={{ height: 4, borderRadius: look.radii.pill, backgroundColor: look.colors.track, overflow: 'hidden', marginEnd: 8 }}>
                    <View style={{ height: 4, width: `${Math.min(100, Math.max(0, pct))}%`, backgroundColor: look.colors.accent }} />
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>
      ) : null}
      <FieldMessages error={shownError} description={description} />
    </View>
  );
}

export interface NativeNumberInputProps {
  /** Controlled number. `null` means empty. */
  value?: number | null;
  /** Initial number when uncontrolled. */
  defaultValue?: number | null;
  /** Called with the number after a step or when the field loses focus. */
  onValueChange?: (value: number | null) => void;
  /** Lowest number allowed. */
  min?: number;
  /** Highest number allowed. */
  max?: number;
  /** Size of one step. */
  step?: number;
  /** Character between the whole number and its decimals. */
  decimalSeparator?: string;
  /** Visible label above the field. */
  label?: ReactNode;
  /** Help text below the field. */
  description?: ReactNode;
  /** Error text below the field. Also marks the field invalid. */
  error?: ReactNode;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
  /** Blocks editing and stepping. */
  disabled?: boolean;
  /** Keeps the number visible but fixed. */
  readOnly?: boolean;
  /** Marks the field as required for assistive tech. */
  required?: boolean;
  /** Placeholder shown when empty. */
  placeholder?: string;
  /** Name for screen readers when there is no visible label. */
  'aria-label'?: string;
}

/** Numeric input with decrement/increment buttons, matching `Input` and `Select` field styles. */
export function NumberInput({
  value,
  defaultValue,
  onValueChange,
  min,
  max,
  step,
  decimalSeparator,
  label,
  description,
  error,
  invalid,
  disabled,
  readOnly,
  required,
  placeholder,
  'aria-label': ariaLabel,
}: NativeNumberInputProps) {
  const { View, Pressable, Text, TextInput } = getRnPrimitives();
  const { tokens, nativeDesign, messages, haptics } = useMonokNative();
  const look = useLook();
  const [focused, setFocused] = useState(false);
  const [snapshot, send] = useRnMachine(createNumberFieldMachine, {
    value,
    defaultValue,
    min,
    max,
    step,
    decimalSeparator,
    disabled,
    readOnly,
    required,
    invalid: invalid || Boolean(error),
    onValueChange,
  });
  const styles = useMemo(
    () =>
      nativeDesign.input(tokens, {
        focused,
        invalid: snapshot.invalid,
        disabled: snapshot.disabled,
      }),
    [nativeDesign, tokens, focused, snapshot.invalid, snapshot.disabled]
  );
  const Control = TextInput ?? Text;
  const name = typeof label === 'string' ? label : ariaLabel;

  return (
    <View data-scope="number-input" data-part="root" style={styles.rootStyle}>
      {label ? <Text style={styles.labelStyle}>{label}</Text> : null}
      <View
        data-part="field"
        style={{
          ...styles.fieldStyle,
          paddingHorizontal: 0,
          gap: 0,
          alignItems: 'center',
          overflow: 'hidden',
        }}
      >
        <Pressable
          role="button"
          accessibilityRole="button"
          aria-label={messages.decrease}
          disabled={!snapshot.canDecrement}
          onPress={() => {
            haptics?.selection?.();
            send({ type: 'DECREMENT' });
          }}
          data-part="decrement"
          style={{
            width: 44,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: snapshot.canDecrement ? 1 : 0.35,
          }}
        >
          <MinusIcon color={look.colors.actionText} size={14} />
        </Pressable>
        <Control
          data-part="control"
          role="textbox"
          accessibilityLabel={name}
          aria-label={name}
          aria-invalid={snapshot.invalid || undefined}
          aria-required={required || undefined}
          keyboardType={snapshot.inputMode === 'numeric' ? 'number-pad' : 'decimal-pad'}
          value={snapshot.inputValue}
          placeholder={placeholder}
          placeholderTextColor={look.colors.muted}
          editable={!snapshot.disabled && !snapshot.readOnly}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            send({ type: 'COMMIT' });
          }}
          onSubmitEditing={() => send({ type: 'COMMIT' })}
          onChangeText={(raw: string) => send({ type: 'SET_INPUT', raw })}
          style={{
            ...styles.inputStyle,
            textAlign: 'center',
            fontVariant: ['tabular-nums'],
            outlineWidth: 0,
          }}
        />
        <Pressable
          role="button"
          accessibilityRole="button"
          aria-label={messages.increase}
          disabled={!snapshot.canIncrement}
          onPress={() => {
            haptics?.selection?.();
            send({ type: 'INCREMENT' });
          }}
          data-part="increment"
          style={{
            width: 44,
            height: 44,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: snapshot.canIncrement ? 1 : 0.35,
          }}
        >
          <PlusIcon color={look.colors.actionText} size={14} />
        </Pressable>
      </View>
      <FieldMessages error={error} description={description} />
    </View>
  );
}

export interface NativeSegmentedControlItem extends RadioItemSpec {
  /** Visible segment text. */
  label: ReactNode;
}

export interface NativeSegmentedControlProps {
  /** Segments in order. */
  items: NativeSegmentedControlItem[];
  /** Controlled selected value. */
  value?: string;
  /** Initial selected value when uncontrolled. */
  defaultValue?: string;
  /** Called with the selected value. */
  onValueChange?: (value: string) => void;
  /** Blocks every segment. */
  disabled?: boolean;
  /** Name for screen readers. */
  ariaLabel?: string;
  /** Alias for `ariaLabel`. */
  'aria-label'?: string;
}

/** Pill-style segmented radio selector using `useLook()` and `createRadioGroupMachine`. */
export function SegmentedControl({
  items,
  value,
  defaultValue,
  onValueChange,
  disabled,
  ariaLabel,
  'aria-label': ariaLabelAttr,
}: NativeSegmentedControlProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { haptics } = useMonokNative();
  const look = useLook();
  const itemSpecs = useMemo(() => items.map(({ value: v, disabled: d }) => ({ value: v, disabled: d })), [items]);
  const [snapshot, send] = useRnMachine(createRadioGroupMachine, {
    items: itemSpecs,
    value,
    defaultValue,
    onValueChange,
    disabled,
  });

  return (
    <View
      role="radiogroup"
      accessibilityRole="radiogroup"
      aria-label={ariaLabelAttr ?? ariaLabel ?? 'Segmented control'}
      data-scope="segmented"
      data-part="root"
      style={{
        flexDirection: 'row',
        padding: 3,
        gap: 2,
        borderRadius: look.radii.pill,
        backgroundColor: look.colors.well,
      }}
    >
      {items.map((item) => {
        const checked = snapshot.value === item.value;
        const off = snapshot.disabled || Boolean(item.disabled);
        return (
          <Pressable
            key={item.value}
            role="radio"
            accessibilityRole="radio"
            aria-checked={checked}
            aria-disabled={off || undefined}
            accessibilityState={{ checked, disabled: off }}
            disabled={off}
            hitSlop={4}
            onPress={() => {
              haptics?.selection?.();
              send({ type: 'SELECT', value: item.value });
            }}
            data-part="item"
            data-state={checked ? 'checked' : 'unchecked'}
            style={{
              flex: 1,
              minHeight: 38,
              paddingHorizontal: 12,
              borderRadius: look.radii.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: checked ? look.colors.segment : 'transparent',
              opacity: off ? 0.45 : 1,
            }}
          >
            {typeof item.label === 'string' ? (
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 13.5,
                  fontWeight: checked ? '600' : '500',
                  color: checked ? look.colors.text : look.colors.secondary,
                }}
              >
                {item.label}
              </Text>
            ) : (
              item.label
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
