import React, { useId, useMemo, useRef, type ReactNode } from 'react';
import {
  createComboboxMachine,
  createSelectMachine,
  type ComboboxOption,
  type FloatingAlign,
  type FloatingSide,
  type SelectOptionSpec,
} from '@monok-ui/core';
import { CheckIcon, CrossIcon } from './internal/icons.js';
import { AnchoredPopup, useBackButton, usePopupStyles } from './internal/popup.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives, type RnMeasurable } from './runtime.js';

interface FieldProps {
  /** Visible label. Without it, pass `aria-label`. */
  label?: string;
  /** Help text below the field. */
  description?: string;
  /** Error text below the field. Also marks the field invalid. */
  error?: string;
  /** Hint shown while the field is empty. Without it, a built-in text in the provider's language. */
  placeholder?: string;
  /** Blocks the field. A press does not open the list. */
  disabled?: boolean;
  /** Controlled open state of the list. */
  open?: boolean;
  /** Opens the list on first render. */
  defaultOpen?: boolean;
  /** Called when the list opens or closes, also by a touch outside or the Android back button. */
  onOpenChange?: (open: boolean) => void;
  /** Controlled value. Pass an empty string for no selection. */
  value?: string;
  /** Initial value when uncontrolled. */
  defaultValue?: string;
  /** Called with the chosen value. Clearing a combobox passes an empty string. */
  onValueChange?: (value: string) => void;
  /** Preferred side. Flips when there is no room. */
  side?: FloatingSide;
  /** Alignment along the field. */
  align?: FloatingAlign;
  /** Name for screen readers when there is no visible label. */
  'aria-label'?: string;
}

function Field({ label, description, error, children }: FieldProps & { children: ReactNode }) {
  const { View, Text } = getRnPrimitives();
  const styles = usePopupStyles();
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      {children}
      {error ? (
        <Text role="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
      {description ? <Text style={styles.secondary}>{description}</Text> : null}
    </View>
  );
}

export interface NativeSelectItem extends SelectOptionSpec {
  /** Icon before the label. The field shows it too once the option is chosen. */
  icon?: ReactNode;
  /** Second line under the label. */
  description?: string;
}

export interface NativeComboboxItem extends ComboboxOption {
  /** Icon before the label in the list. */
  icon?: ReactNode;
  /** Second line under the label. */
  description?: string;
}

function Options({
  items,
  value,
  maxHeight,
  id,
  label,
  emptyLabel,
  onSelect,
}: {
  id: string;
  items: NativeSelectItem[];
  value: string | null;
  maxHeight: number;
  label?: string;
  emptyLabel?: string;
  onSelect: (value: string) => void;
}) {
  const { View, Text, Pressable, ScrollView } = getRnPrimitives();
  const { haptics } = useMonokNative();
  const styles = usePopupStyles();
  const List = ScrollView ?? View;
  if (items.length === 0) {
    return (
      <Text id={id} role="status" style={{ ...styles.secondary, padding: 12 }}>
        {emptyLabel}
      </Text>
    );
  }
  return (
    <List id={id} role="listbox" aria-label={label} keyboardShouldPersistTaps="handled" style={{ maxHeight }}>
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <Pressable
            key={item.value}
            role="option"
            aria-selected={selected}
            aria-disabled={item.disabled || undefined}
            accessibilityState={{ selected, disabled: Boolean(item.disabled) }}
            disabled={item.disabled}
            onPress={() => {
              haptics?.selection?.();
              onSelect(item.value);
            }}
            style={({ pressed }: { pressed: boolean }) => ({
              ...styles.row,
              ...(pressed || selected ? styles.rowActive : undefined),
              opacity: item.disabled ? 0.45 : 1,
            })}
          >
            {item.icon}
            <View style={{ flex: 1 }}>
              <Text style={styles.rowText}>{item.label}</Text>
              {item.description ? <Text style={styles.secondary}>{item.description}</Text> : null}
            </View>
            {selected ? <CheckIcon color={styles.check.color} /> : null}
          </Pressable>
        );
      })}
    </List>
  );
}

export interface NativeSelectProps extends FieldProps {
  /** Options to choose from. */
  items: NativeSelectItem[];
}

export function Select({ items, side = 'bottom', align = 'start', ...props }: NativeSelectProps) {
  const { Pressable, Platform, Text, View } = getRnPrimitives();
  const { messages, tokens } = useMonokNative();
  const styles = usePopupStyles();
  const anchorRef = useRef<RnMeasurable | null>(null);
  const name = props.label ?? props['aria-label'];
  const listId = useId();
  const [snapshot, send] = useRnMachine(createSelectMachine, {
    items,
    value: props.value,
    defaultValue: props.defaultValue,
    onValueChange: props.onValueChange,
    open: props.open,
    defaultOpen: props.defaultOpen,
    onOpenChange: props.onOpenChange,
    disabled: props.disabled,
  });
  const close = () => send({ type: 'CLOSE' });
  useBackButton(snapshot.open, close);
  const selected = items.find((item) => item.value === snapshot.value);
  const shown = selected?.label ?? props.placeholder ?? messages.selectPlaceholder;

  return (
    <Field {...props}>
      <Pressable
        ref={anchorRef}
        role="combobox"
        aria-label={name}
        aria-expanded={snapshot.open}
        aria-disabled={snapshot.disabled || undefined}
        accessibilityState={{ expanded: snapshot.open, disabled: snapshot.disabled }}
        // Browsers read the text inside; screen readers on devices need it spelled out.
        accessibilityValue={Platform.OS === 'web' ? undefined : { text: shown }}
        aria-controls={snapshot.open ? listId : undefined}
        disabled={snapshot.disabled}
        onPress={() => send({ type: 'TOGGLE' })}
        style={{
          ...styles.trigger,
          ...(snapshot.open ? styles.triggerOpen : undefined),
          ...(props.error ? styles.triggerInvalid : undefined),
          opacity: snapshot.disabled ? 0.55 : 1,
        }}
      >
        {selected?.icon}
        <Text
          numberOfLines={1}
          style={{ ...styles.rowText, flex: 1, ...(selected ? undefined : { color: tokens.colors.fgSecondary }) }}
        >
          {shown}
        </Text>
        <View style={styles.chevron} />
      </Pressable>
      {snapshot.present ? (
        <AnchoredPopup
          anchorRef={anchorRef}
          side={side}
          align={align}
          sideOffset={6}
          matchWidth
          onDismiss={close}
          dismissLabel={messages.close}
          panelProps={{ style: { padding: 5 } }}
        >
          {({ maxHeight }) => (
            <Options
              items={items}
              value={snapshot.value}
              maxHeight={maxHeight}
              id={listId}
              label={name}
              onSelect={(value) => send({ type: 'SELECT', value })}
            />
          )}
        </AnchoredPopup>
      ) : null}
    </Field>
  );
}

export interface NativeComboboxProps extends FieldProps {
  /** Options to search. `keywords` match without being shown. */
  items: NativeComboboxItem[];
  /** Controlled search text. */
  inputValue?: string;
  /** Called as the search text changes, also when choosing an option fills in its label. */
  onInputValueChange?: (text: string) => void;
  /** Shown when nothing matches. */
  emptyLabel?: string;
}

export function Combobox({
  items,
  inputValue,
  onInputValueChange,
  emptyLabel,
  side = 'bottom',
  align = 'start',
  ...props
}: NativeComboboxProps) {
  const { View, Text, TextInput, Pressable, Keyboard, Platform } = getRnPrimitives();
  const { messages, tokens } = useMonokNative();
  const styles = usePopupStyles();
  const anchorRef = useRef<RnMeasurable | null>(null);
  const name = props.label ?? props['aria-label'];
  const listId = useId();
  const options = useMemo<ComboboxOption[]>(
    () => items.map(({ value, label, keywords, disabled }) => ({ value, label, keywords, disabled })),
    [items]
  );
  const [snapshot, send] = useRnMachine(createComboboxMachine, {
    items: options,
    value: props.value,
    defaultValue: props.defaultValue,
    onValueChange: props.onValueChange,
    inputValue,
    onInputValueChange,
    open: props.open,
    defaultOpen: props.defaultOpen,
    onOpenChange: props.onOpenChange,
    disabled: props.disabled,
  });
  const close = () => send({ type: 'CLOSE' });
  useBackButton(snapshot.open, close);
  const Control = TextInput ?? Text;

  return (
    <Field {...props}>
      <View
        ref={anchorRef}
        collapsable={false}
        style={{
          ...styles.trigger,
          ...(snapshot.open ? styles.triggerOpen : undefined),
          ...(props.error ? styles.triggerInvalid : undefined),
          opacity: snapshot.disabled ? 0.55 : 1,
        }}
      >
        <Control
          role="combobox"
          // React Native's text field ignores `aria-label`.
          accessibilityLabel={name}
          aria-label={name}
          aria-expanded={snapshot.open}
          accessibilityState={{ expanded: snapshot.open, disabled: snapshot.disabled }}
          aria-controls={snapshot.open ? listId : undefined}
          value={snapshot.inputValue}
          editable={!snapshot.disabled}
          placeholder={props.placeholder ?? messages.comboboxPlaceholder}
          placeholderTextColor={tokens.colors.fgMuted}
          autoCorrect={false}
          autoCapitalize="none"
          selectionColor={tokens.colors.accent}
          onFocus={() => send({ type: 'OPEN' })}
          // A field that already has focus gets no focus event when it is pressed again.
          onPressIn={() => send({ type: 'OPEN' })}
          onClick={() => send({ type: 'OPEN' })}
          onChangeText={(value: string) => send({ type: 'INPUT', value })}
          onSubmitEditing={() => send({ type: 'SELECT' })}
          style={{ ...styles.rowText, flex: 1, height: '100%', padding: 0, outlineWidth: 0 }}
        />
        {snapshot.inputValue && !snapshot.disabled ? (
          <Pressable
            role="button"
            aria-label={messages.clear}
            hitSlop={8}
            onPress={() => send({ type: 'CLEAR' })}
            style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}
          >
            <CrossIcon size={11} color={tokens.colors.fgSecondary} />
          </Pressable>
        ) : null}
      </View>
      {snapshot.open ? (
        <AnchoredPopup
          anchorRef={anchorRef}
          side={side}
          align={align}
          sideOffset={6}
          matchWidth
          onDismiss={close}
          dismissLabel={messages.close}
          panelProps={{ style: { padding: 5 } }}
        >
          {({ maxHeight }) => (
            <Options
              items={snapshot.filteredItems.map(
                (option) => items.find((item) => item.value === option.value) ?? option
              )}
              value={snapshot.value}
              maxHeight={maxHeight}
              id={listId}
              label={name}
              emptyLabel={emptyLabel ?? messages.noResults}
              onSelect={(value) => {
                send({ type: 'SELECT', value });
                if (Platform.OS !== 'web') Keyboard?.dismiss?.();
              }}
            />
          )}
        </AnchoredPopup>
      ) : null}
    </Field>
  );
}
