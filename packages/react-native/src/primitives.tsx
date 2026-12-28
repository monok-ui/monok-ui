import React, { useMemo, type ReactNode } from 'react';
import {
  createCheckboxMachine,
  createInputMachine,
  type CheckboxProps as CoreCheckboxProps,
} from '@monok-ui/core';
import {
  type SolidBadgeTone,
} from '@monok-ui/styles/rn';
import { CheckIcon, CrossIcon, MinusIcon } from './internal/icons.js';
import { SpringPressable } from './internal/motion.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives } from './runtime.js';

export function Box({ style, children }: { style?: Record<string, unknown>; children?: ReactNode }) {
  const { View } = getRnPrimitives();
  return (
    <View data-scope="box" data-part="root" style={style}>
      {children}
    </View>
  );
}

export function Stack({
  direction = 'column',
  gap = 12,
  style,
  children,
}: {
  direction?: 'column' | 'row';
  gap?: number;
  style?: Record<string, unknown>;
  children?: ReactNode;
}) {
  const { View } = getRnPrimitives();
  return (
    <View
      data-scope="stack"
      data-part="root"
      style={{ flexDirection: direction, gap, ...(direction === 'row' ? { alignItems: 'center' } : undefined), ...style }}
    >
      {children}
    </View>
  );
}

export function Divider({ orientation = 'horizontal' }: { orientation?: 'horizontal' | 'vertical' }) {
  const { View } = getRnPrimitives();
  const { tokens } = useMonokNative();
  return (
    <View
      data-scope="divider"
      data-part="root"
      style={
        orientation === 'horizontal'
          ? { height: 1, width: '100%', backgroundColor: tokens.colors.hairline }
          : { width: 1, alignSelf: 'stretch', backgroundColor: tokens.colors.hairline }
      }
    />
  );
}

export function Card({
  title,
  description,
  elevation = 'default',
  children,
}: {
  title?: string;
  description?: string;
  elevation?: 'default' | 'flat' | 'floating';
  children?: ReactNode;
}) {
  const { View, Text } = getRnPrimitives();
  const { tokens, nativeDesign } = useMonokNative();
  const cardStyle = useMemo(() => nativeDesign.card(tokens, elevation), [nativeDesign, tokens, elevation]);

  return (
    <View data-scope="card" data-part="root" style={cardStyle}>
      {title ? (
        <Text data-part="title" style={{ fontSize: 15, fontWeight: '700', color: tokens.colors.fgPrimary }}>
          {title}
        </Text>
      ) : null}
      {description ? (
        <Text data-part="description" style={{ fontSize: 12.5, color: tokens.colors.fgSecondary, marginTop: 4 }}>
          {description}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

export function Badge({ tone = 'neutral', children }: { tone?: SolidBadgeTone; children?: ReactNode }) {
  const { View, Text } = getRnPrimitives();
  const { tokens, nativeDesign } = useMonokNative();
  const { containerStyle, textStyle } = useMemo(() => nativeDesign.badge(tokens, tone), [nativeDesign, tokens, tone]);
  return (
    <View data-scope="badge" data-part="root" data-tone={tone} style={containerStyle}>
      <Text style={textStyle}>{children}</Text>
    </View>
  );
}

export interface NativeCheckboxProps extends CoreCheckboxProps {
  label?: string;
  /** Help text below the label. */
  description?: string;
  'aria-label'?: string;
}

export function Checkbox({
  label,
  description,
  'aria-label': ariaLabel,
  ...coreProps
}: NativeCheckboxProps) {
  const { View, Text } = getRnPrimitives();
  const { tokens, haptics, nativeDesign } = useMonokNative();
  const [snapshot, send] = useRnMachine(createCheckboxMachine, coreProps);
  const styles = useMemo(
    () =>
      nativeDesign.checkbox(tokens, {
        checked: snapshot.checked === true,
        indeterminate: snapshot.indeterminate,
        pressed: snapshot.pressed,
        disabled: snapshot.disabled,
      }),
    [nativeDesign, tokens, snapshot.checked, snapshot.indeterminate, snapshot.pressed, snapshot.disabled]
  );

  return (
    <View data-scope="checkbox" data-state={snapshot.state} style={styles.rootStyle}>
      <SpringPressable
        role="checkbox"
        accessibilityRole="checkbox"
        accessibilityState={{
          checked: snapshot.indeterminate ? 'mixed' : snapshot.checked === true,
          disabled: snapshot.disabled,
        }}
        aria-checked={snapshot.indeterminate ? 'mixed' : snapshot.checked === true}
        aria-label={label ?? ariaLabel}
        accessibilityHint={description}
        hitSlop={12}
        disabled={snapshot.disabled}
        onPressIn={() => send({ type: 'PRESS_START' })}
        onPressOut={() => send({ type: 'PRESS_END' })}
        onPress={() => {
          haptics?.selection?.();
          send({ type: 'TOGGLE' });
        }}
        data-part="control"
        style={styles.controlStyle}
      >
        {snapshot.indeterminate ? (
          <MinusIcon color={styles.indicatorStyle.color} />
        ) : snapshot.checked === true ? (
          <CheckIcon color={styles.indicatorStyle.color} />
        ) : null}
      </SpringPressable>
      {label || description ? (
        <View style={{ flexShrink: 1, gap: 2 }}>
          {label ? (
            <Text style={styles.labelStyle} onPress={() => send({ type: 'TOGGLE' })}>
              {label}
            </Text>
          ) : null}
          {description ? (
            <Text style={{ fontSize: 13, color: tokens.colors.fgSecondary }}>{description}</Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

export interface NativeInputProps {
  value?: string;
  defaultValue?: string;
  label?: string;
  description?: string;
  placeholder?: string;
  disabled?: boolean;
  /** Error text below the field. Also marks the field invalid. */
  error?: string;
  invalid?: boolean;
  clearable?: boolean;
  onValueChange?: (value: string) => void;
  onBlur?: () => void;
  onSubmit?: () => void;
  'aria-label'?: string;
  /** Props for the `TextInput` inside, such as `keyboardType` or `secureTextEntry`. */
  inputProps?: Record<string, unknown>;
}

export function Input({
  label,
  description,
  placeholder,
  disabled,
  error,
  invalid,
  clearable,
  onBlur,
  onSubmit,
  'aria-label': ariaLabel,
  inputProps,
  ...coreProps
}: NativeInputProps) {
  const { View, Text, TextInput, Pressable } = getRnPrimitives();
  const { tokens, messages, nativeDesign } = useMonokNative();
  const [snapshot, send] = useRnMachine(createInputMachine, {
    ...coreProps,
    disabled,
    invalid: invalid || Boolean(error),
    clearable,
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

  const ControlInput = TextInput ?? Text;

  return (
    <View data-scope="input" data-part="root" style={styles.rootStyle}>
      {label ? <Text style={styles.labelStyle}>{label}</Text> : null}
      <View data-part="field" style={styles.fieldStyle}>
        <ControlInput
          {...inputProps}
          data-part="control"
          // React Native's text field ignores `aria-label`.
          accessibilityLabel={label ?? ariaLabel ?? placeholder}
          aria-label={label ?? ariaLabel ?? placeholder}
          selectionColor={tokens.colors.accent}
          accessibilityHint={error ?? description}
          value={snapshot.value}
          placeholder={placeholder}
          placeholderTextColor={tokens.colors.fgMuted}
          editable={!snapshot.disabled && !snapshot.readOnly}
          onFocus={() => send({ type: 'FOCUS' })}
          onBlur={() => {
            send({ type: 'BLUR' });
            onBlur?.();
          }}
          onSubmitEditing={onSubmit}
          onChangeText={(text: string) => send({ type: 'CHANGE', value: text })}
          style={styles.inputStyle}
        />
        {snapshot.showClear ? (
          <Pressable
            data-part="clear-trigger"
            role="button"
            aria-label={messages.clear}
            hitSlop={8}
            style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}
            onPress={() => send({ type: 'CLEAR' })}
          >
            <CrossIcon size={11} color={tokens.colors.fgSecondary} />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text role="alert" style={{ fontSize: 13, color: tokens.colors.danger }}>
          {error}
        </Text>
      ) : null}
      {description ? <Text style={styles.descriptionStyle}>{description}</Text> : null}
    </View>
  );
}
