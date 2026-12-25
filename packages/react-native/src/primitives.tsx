import React, { useMemo, type ReactNode } from 'react';
import {
  createAccordionMachine,
  createCheckboxMachine,
  createInputMachine,
  type AccordionItemSpec,
  type AccordionProps as CoreAccordionProps,
  type CheckboxProps as CoreCheckboxProps,
} from '@monok-ui/core';
import {
  getSolidBadgeRnStyles,
  getSolidCardRnStyles,
  getSolidCheckboxRnStyles,
  getSolidInputRnStyles,
  type SolidBadgeTone,
} from '@monok-ui/styles/rn';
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
  const { tokens } = useMonokNative();
  const cardStyle = useMemo(() => getSolidCardRnStyles(tokens, elevation), [tokens, elevation]);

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
  const { tokens } = useMonokNative();
  const { containerStyle, textStyle } = useMemo(() => getSolidBadgeRnStyles(tokens, tone), [tokens, tone]);
  return (
    <View data-scope="badge" data-part="root" data-tone={tone} style={containerStyle}>
      <Text style={textStyle}>{children}</Text>
    </View>
  );
}

export interface NativeCheckboxProps extends CoreCheckboxProps {
  label?: string;
}

export function Checkbox({ label, ...coreProps }: NativeCheckboxProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens, haptics } = useMonokNative();
  const [snapshot, send] = useRnMachine(createCheckboxMachine, coreProps);
  const styles = useMemo(
    () =>
      getSolidCheckboxRnStyles(tokens, {
        checked: snapshot.checked === true,
        indeterminate: snapshot.indeterminate,
        pressed: snapshot.pressed,
        disabled: snapshot.disabled,
      }),
    [tokens, snapshot.checked, snapshot.indeterminate, snapshot.pressed, snapshot.disabled]
  );

  const glyph = snapshot.indeterminate ? '−' : snapshot.checked === true ? '✓' : '';

  return (
    <View data-scope="checkbox" data-state={snapshot.state} style={styles.rootStyle}>
      <Pressable
        role="checkbox"
        accessibilityRole="checkbox"
        accessibilityState={{
          checked: snapshot.indeterminate ? 'mixed' : snapshot.checked === true,
          disabled: snapshot.disabled,
        }}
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
        <Text style={styles.indicatorStyle}>{glyph}</Text>
      </Pressable>
      {label ? (
        <Text style={styles.labelStyle} onPress={() => send({ type: 'TOGGLE' })}>
          {label}
        </Text>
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
  invalid?: boolean;
  clearable?: boolean;
  onValueChange?: (value: string) => void;
}

export function Input({
  label,
  description,
  placeholder,
  disabled,
  invalid,
  clearable,
  ...coreProps
}: NativeInputProps) {
  const { View, Text, TextInput, Pressable } = getRnPrimitives();
  const { tokens } = useMonokNative();
  const [snapshot, send] = useRnMachine(createInputMachine, {
    ...coreProps,
    disabled,
    invalid,
    clearable,
  });
  const styles = useMemo(
    () =>
      getSolidInputRnStyles(tokens, {
        focused: snapshot.focused,
        invalid: snapshot.invalid,
        disabled: snapshot.disabled,
      }),
    [tokens, snapshot.focused, snapshot.invalid, snapshot.disabled]
  );

  const ControlInput = TextInput ?? Text;

  return (
    <View data-scope="input" data-part="root" style={styles.rootStyle}>
      {label ? <Text style={styles.labelStyle}>{label}</Text> : null}
      <View data-part="field" style={styles.fieldStyle}>
        <ControlInput
          data-part="control"
          accessibilityLabel={label ?? placeholder}
          value={snapshot.value}
          placeholder={placeholder}
          placeholderTextColor={tokens.colors.fgMuted}
          editable={!snapshot.disabled && !snapshot.readOnly}
          onFocus={() => send({ type: 'FOCUS' })}
          onBlur={() => send({ type: 'BLUR' })}
          onChangeText={(text: string) => send({ type: 'CHANGE', value: text })}
          style={styles.inputStyle}
        />
        {snapshot.showClear ? (
          <Pressable data-part="clear-trigger" onPress={() => send({ type: 'CLEAR' })}>
            <Text style={{ fontSize: 11, color: tokens.colors.fgSecondary }}>清除</Text>
          </Pressable>
        ) : null}
      </View>
      {description ? <Text style={styles.descriptionStyle}>{description}</Text> : null}
    </View>
  );
}

export interface NativeAccordionOption extends AccordionItemSpec {
  title: string;
  content: ReactNode;
}

export interface NativeAccordionProps extends Omit<CoreAccordionProps, 'items'> {
  items: NativeAccordionOption[];
}

export function Accordion({ items, ...coreProps }: NativeAccordionProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { tokens, haptics } = useMonokNative();
  const itemSpecs = useMemo(() => items.map(({ value, disabled }) => ({ value, disabled })), [items]);
  const [snapshot, send] = useRnMachine(createAccordionMachine, { ...coreProps, items: itemSpecs });

  return (
    <View data-scope="accordion" data-part="root" style={getSolidCardRnStyles(tokens, 'default')}>
      {items.map((item) => {
        const open = snapshot.value.includes(item.value);
        return (
          <View key={item.value} data-part="item" data-state={open ? 'open' : 'closed'}>
            <Pressable
              role="button"
              accessibilityRole="button"
              accessibilityState={{ expanded: open, disabled: Boolean(item.disabled) }}
              disabled={item.disabled}
              onPress={() => {
                haptics?.selection?.();
                send({ type: 'TOGGLE', value: item.value });
              }}
              data-part="trigger"
              style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 }}
            >
              <Text style={{ fontSize: 14, fontWeight: '600', color: tokens.colors.fgPrimary }}>
                {item.title}
              </Text>
              <Text style={{ fontSize: 12, color: tokens.colors.fgMuted }}>
                {open ? '⌃' : '⌄'}
              </Text>
            </Pressable>
            {open ? <View data-part="content">{item.content}</View> : null}
          </View>
        );
      })}
    </View>
  );
}
