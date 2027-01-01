import React, { useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createInputMachine } from '@monok-ui/core';
import { ChevronLeftIcon, CrossIcon, SearchIcon } from './internal/icons.js';
import { useLook } from './internal/look.js';
import { getAnimatedView, usePan, usePosition } from './internal/motion.js';
import { Bar, EdgeLayer } from './internal/popup.js';
import type { NativeStyle } from './design.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getDirection, getRnPrimitives, type RnAnimatedValueLike } from './runtime.js';

const EDGE_STRIPS: ReadonlyArray<readonly [number, number]> = [
  [1, 0.14],
  [0.78, 0.18],
  [0.58, 0.22],
  [0.38, 0.24],
  [0.2, 0.26],
];

export interface ScrollOffsetController {
  /** Pass to `NavigationBar`'s `scrollOffset` prop. */
  scrollOffset: RnAnimatedValueLike | number;
  /** Pass to `ScrollView`'s `onScroll` prop. */
  onScroll: (event: { nativeEvent: { contentOffset: { y: number } } }) => void;
  /** Pass to `ScrollView` so every scroll frame is reported. */
  scrollEventThrottle: 16;
}

/** Tracks a `ScrollView`'s vertical offset without re-rendering on each scroll frame. */
export function useScrollOffset(): ScrollOffsetController {
  const offset = usePosition(0);
  return useMemo<ScrollOffsetController>(
    () => ({
      scrollOffset: offset.value,
      scrollEventThrottle: 16,
      onScroll: (event) => {
        const y = event?.nativeEvent?.contentOffset?.y ?? 0;
        offset.set(Math.max(0, y));
      },
    }),
    [offset]
  );
}

export interface ScrollEdgeProps {
  /** Edge that the content softens towards. */
  side?: 'top' | 'bottom';
  /** How far the fade reaches, in pixels. */
  size?: number;
  /** Optional extra style for the outer edge overlay. */
  style?: NativeStyle;
}

/** Softens what scrolls under a floating bar using stacked translucent strips of the page color. */
export function ScrollEdge({ side = 'top', size = 80, style }: ScrollEdgeProps) {
  const { View } = getRnPrimitives();
  const { colors } = useLook();
  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        [side]: 0,
        height: size,
        ...style,
      }}
    >
      {EDGE_STRIPS.map(([ratio, opacity], index) => (
        <View
          key={index}
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            [side]: 0,
            height: size * ratio,
            backgroundColor: colors.canvas,
            opacity,
          }}
        />
      ))}
    </View>
  );
}

export interface NavigationBarProps {
  /** Name of the page. */
  title: ReactNode;
  /** Small line under the title. */
  subtitle?: ReactNode;
  /** Shows the title large below the bar and shrinks it into the bar as the page scrolls. */
  largeTitle?: boolean;
  /** Vertical scroll offset from `useScrollOffset()` or a plain number. */
  scrollOffset?: RnAnimatedValueLike | number;
  /** Buttons at the start, such as `BackButton`. They share one piece of glass. */
  leading?: ReactNode;
  /** Buttons at the end. They share one piece of glass. */
  trailing?: ReactNode;
  /** A row under the bar, such as a search field. */
  below?: ReactNode;
  /** Optional extra style for the bar container. */
  style?: NativeStyle;
}

function interpolateValue(
  source: RnAnimatedValueLike | number | undefined,
  inputRange: number[],
  outputRange: number[],
  fallback: number
): unknown {
  if (source === undefined) return fallback;
  if (typeof source === 'number') {
    if (inputRange.length < 2) return fallback;
    const first = inputRange[0]!;
    const last = inputRange[inputRange.length - 1]!;
    if (source <= first) return outputRange[0] ?? fallback;
    if (source >= last) return outputRange[outputRange.length - 1] ?? fallback;
    for (let i = 0; i < inputRange.length - 1; i += 1) {
      const a = inputRange[i]!;
      const b = inputRange[i + 1]!;
      if (source >= a && source <= b) {
        const t = b === a ? 0 : (source - a) / (b - a);
        const oa = outputRange[i] ?? fallback;
        const ob = outputRange[i + 1] ?? fallback;
        return oa + (ob - oa) * t;
      }
    }
    return fallback;
  }
  if (source.interpolate) {
    return source.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
  }
  return fallback;
}

export function NavigationBar({
  title,
  subtitle,
  largeTitle = false,
  scrollOffset,
  leading,
  trailing,
  below,
  style,
}: NavigationBarProps) {
  const { View, Text } = getRnPrimitives();
  const { insets } = useMonokNative();
  const { type } = useLook();
  const AnimatedView = getAnimatedView();
  const [largeHeight, setLargeHeight] = useState(45);
  const safeHeight = Math.max(24, largeHeight);

  const edgeOpacity = interpolateValue(scrollOffset, [0, 16], [0, 1], 0);
  const smallOpacity = largeTitle
    ? interpolateValue(scrollOffset, [0, safeHeight * 0.35, safeHeight * 0.85, safeHeight], [0, 0, 0.85, 1], 0)
    : 1;
  const largeOpacity = interpolateValue(scrollOffset, [0, safeHeight * 0.5, safeHeight], [1, 0, 0], 1);
  const largeScale = interpolateValue(scrollOffset, [0, safeHeight], [1, 0.86], 1);

  const group = (content: ReactNode) =>
    content !== undefined && content !== null && content !== false ? (
      <Bar style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingHorizontal: 4 }}>
        {content}
      </Bar>
    ) : null;

  return (
    <View
      style={{
        paddingTop: insets.top + 8,
        paddingBottom: 8,
        paddingHorizontal: 16,
        ...style,
      }}
    >
      <AnimatedView
        aria-hidden
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          opacity: edgeOpacity,
        }}
      >
        <ScrollEdge side="top" size={insets.top + 72} />
      </AnimatedView>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 44,
          gap: 8,
        }}
      >
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
          {group(leading)}
        </View>
        <AnimatedView
          aria-hidden={largeTitle || undefined}
          style={{
            flexShrink: 1,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: smallOpacity,
          }}
        >
          {typeof title === 'string' || typeof title === 'number' ? (
            <Text role={largeTitle ? undefined : 'heading'} numberOfLines={1} style={type.title}>
              {title}
            </Text>
          ) : (
            title
          )}
          {subtitle !== undefined && subtitle !== null && subtitle !== false ? (
            <Text numberOfLines={1} style={{ ...type.caption, lineHeight: 14 }}>
              {subtitle}
            </Text>
          ) : null}
        </AnimatedView>
        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' }}>
          {group(trailing)}
        </View>
      </View>

      {largeTitle ? (
        <AnimatedView
          onLayout={(event: { nativeEvent: { layout: { height: number } } }) => {
            const h = event.nativeEvent.layout.height;
            if (h > 0 && Math.abs(h - largeHeight) > 1) setLargeHeight(h);
          }}
          style={{
            marginTop: 4,
            opacity: largeOpacity,
            transform: [{ scale: largeScale }],
            transformOrigin: getDirection() < 0 ? 'right center' : 'left center',
          }}
        >
          {typeof title === 'string' || typeof title === 'number' ? (
            <Text role="heading" style={type.largeTitle}>
              {title}
            </Text>
          ) : (
            title
          )}
        </AnimatedView>
      ) : null}

      {below !== undefined && below !== null && below !== false ? (
        <View style={{ marginTop: 8 }}>{below}</View>
      ) : null}
    </View>
  );
}

export interface BackButtonProps {
  /** Name of the page before this one. */
  label?: string;
  /** Shows only the arrow. */
  iconOnly?: boolean;
  /** Called when pressed. */
  onPress?: () => void;
  /** Disables presses. */
  disabled?: boolean;
  /** Optional extra style. */
  style?: NativeStyle;
}

/** Back button designed to sit inside a `NavigationBar` group without adding nested glass. */
export function BackButton({
  label,
  iconOnly = label === undefined,
  onPress,
  disabled = false,
  style,
}: BackButtonProps) {
  const { Pressable, Text } = getRnPrimitives();
  const { messages } = useMonokNative();
  const { colors } = useLook();
  const text = label ?? messages.back;
  return (
    <Pressable
      role="button"
      aria-label={iconOnly ? text : undefined}
      aria-disabled={disabled || undefined}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }: { pressed: boolean }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        minWidth: 44,
        minHeight: 44,
        paddingHorizontal: iconOnly ? 8 : 10,
        opacity: disabled ? 0.4 : pressed ? 0.55 : 1,
        ...style,
      })}
    >
      <ChevronLeftIcon color={colors.text} size={18} />
      {iconOnly ? null : (
        <Text style={{ fontSize: 17, lineHeight: 22, fontWeight: '500', color: colors.text }}>{text}</Text>
      )}
    </Pressable>
  );
}

export interface ToolbarItem {
  /** Identifies the button. */
  id: string;
  /** Text of the button, or its accessible name when it has an icon. */
  label: string;
  /** Shown instead of the label. */
  icon?: ReactNode;
  /** Called when the button is pressed. */
  onSelect?: () => void;
  /** Shows the button, but it cannot be pressed. */
  disabled?: boolean;
  /** Marks a button that is switched on. */
  pressed?: boolean;
}

/** Buttons that share one piece of glass, `'spacer'` for flexible gap, or any element as-is. */
export type ToolbarEntry = readonly ToolbarItem[] | 'spacer' | ReactElement;

export interface ToolbarProps {
  /** What is in the bar, in order. */
  items: readonly ToolbarEntry[];
  /** Called with the id of the pressed button, after its own `onSelect`. */
  onSelect?: (id: string) => void;
  /** Pins the bar to the top or bottom edge via `EdgeLayer`. */
  placement?: 'top' | 'bottom';
  /** Accessible name for the toolbar. */
  'aria-label'?: string;
  /** Optional extra style for the root row. */
  style?: NativeStyle;
}

const isToolbarGroup = (entry: ToolbarEntry): entry is readonly ToolbarItem[] => Array.isArray(entry);

export function Toolbar({ items, onSelect, placement, 'aria-label': ariaLabel, style }: ToolbarProps) {
  const { View, Pressable, Text, Platform } = getRnPrimitives();
  const { messages, tokens, nativeDesign } = useMonokNative();
  const { colors, radii } = useLook();
  const pressedBackground = nativeDesign.barSelection?.(tokens)?.backgroundColor ?? colors.rowActive;

  const content = (
    <View
      role="toolbar"
      aria-label={ariaLabel ?? messages.toolbarLabel}
      pointerEvents="box-none"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        ...style,
      }}
    >
      {items.map((entry, index) => {
        if (entry === 'spacer') return <View key={index} aria-hidden style={{ flex: 1 }} />;
        if (!isToolbarGroup(entry)) return <React.Fragment key={index}>{entry}</React.Fragment>;
        return (
          <Bar
            key={index}
            role="group"
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              minHeight: 44,
              paddingHorizontal: 4,
            }}
          >
            {entry.map((item) => {
              const hasIcon = item.icon !== undefined && item.icon !== null && item.icon !== false;
              return (
                <Pressable
                  key={item.id}
                  role="button"
                  aria-label={hasIcon ? item.label : undefined}
                  aria-pressed={item.pressed === undefined ? undefined : item.pressed}
                  aria-disabled={item.disabled || undefined}
                  accessibilityState={{ disabled: Boolean(item.disabled) }}
                  disabled={item.disabled}
                  onPress={() => {
                    if (item.disabled) return;
                    item.onSelect?.();
                    onSelect?.(item.id);
                  }}
                  style={({ pressed }: { pressed: boolean }) => ({
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: 44,
                    height: 44,
                    paddingHorizontal: hasIcon ? 10 : 14,
                    borderRadius: radii.pill,
                    backgroundColor: item.pressed ? pressedBackground : 'transparent',
                    opacity: item.disabled ? 0.4 : pressed ? 0.6 : 1,
                  })}
                >
                  {hasIcon ? (
                    item.icon
                  ) : (
                    <Text style={{ fontSize: 15, lineHeight: 20, fontWeight: '500', color: colors.text }}>
                      {item.label}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </Bar>
        );
      })}
    </View>
  );

  return placement ? <EdgeLayer edge={placement}>{content}</EdgeLayer> : content;
}

export interface TabBarItem {
  /** Identifies the tab. */
  value: string;
  /** Text under the icon. */
  label: string;
  /** Icon of the tab. */
  icon?: ReactNode;
  /** Small badge on the tab, such as an unread count. */
  badge?: string | number;
  /** Shows the tab, but it cannot be chosen. */
  disabled?: boolean;
}

export interface TabBarProps {
  /** Tabs in order. Three to five fit well. */
  items: readonly TabBarItem[];
  /** Controlled chosen tab. */
  value?: string;
  /** Initially chosen tab when uncontrolled. */
  defaultValue?: string;
  /** Called when a different tab is chosen. */
  onValueChange?: (value: string) => void;
  /** Called when the already chosen tab is pressed again. */
  onReselect?: (value: string) => void;
  /** Optional separate circular action button beside the bar, such as search. */
  action?: ReactNode;
  /** Pins the bar to the bottom edge via `EdgeLayer`. */
  fixed?: boolean;
  /** Accessible name for the tab bar. */
  'aria-label'?: string;
  /** Optional extra style for the outer container. */
  style?: NativeStyle;
}

function nearestEnabledIndex(items: readonly TabBarItem[], target: number): number {
  const clamped = Math.min(items.length - 1, Math.max(0, Math.round(target)));
  if (!items[clamped]?.disabled) return clamped;
  for (let delta = 1; delta < items.length; delta += 1) {
    const left = clamped - delta;
    if (left >= 0 && !items[left]?.disabled) return left;
    const right = clamped + delta;
    if (right < items.length && !items[right]?.disabled) return right;
  }
  return clamped;
}

const TAB_BAR_PAD = 4;
const TAB_BAR_HEIGHT = 60;

export function TabBar({
  items,
  value,
  defaultValue,
  onValueChange,
  onReselect,
  action,
  fixed = false,
  'aria-label': ariaLabel,
  style,
}: TabBarProps) {
  const { View, Pressable, Text, Platform } = getRnPrimitives();
  const { haptics, tokens, nativeDesign } = useMonokNative();
  const { colors, radii } = useLook();
  const AnimatedView = getAnimatedView();
  const pillStyle = nativeDesign.barSelection?.(tokens);

  const [own, setOwn] = useState(defaultValue ?? items.find((item) => !item.disabled)?.value);
  const currentValue = value ?? own;
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.value === currentValue)
  );

  const [barWidth, setBarWidth] = useState(0);
  const tabWidth = items.length > 0 && barWidth > TAB_BAR_PAD * 2 ? (barWidth - TAB_BAR_PAD * 2) / items.length : 0;
  const maxX = Math.max(0, tabWidth * Math.max(0, items.length - 1));

  const pillX = usePosition(0);
  const [attempt, setAttempt] = useState(0);
  const placedRef = useRef(false);
  const dragStartRef = useRef(0);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (tabWidth <= 0 || draggingRef.current) return;
    const target = activeIndex * tabWidth;
    if (!placedRef.current) {
      placedRef.current = true;
      pillX.set(target);
    } else {
      pillX.settle(target);
    }
  }, [activeIndex, tabWidth, pillX, attempt]);

  const selectIndex = (index: number, fromTap: boolean) => {
    const item = items[index];
    if (!item || item.disabled) return;
    if (item.value === currentValue) {
      if (fromTap) onReselect?.(item.value);
      pillX.settle(index * tabWidth);
      return;
    }
    haptics?.selection?.();
    if (value === undefined) setOwn(item.value);
    onValueChange?.(item.value);
    pillX.settle(index * tabWidth);
    // The app may keep the old tab. Then nothing else moves the pill back.
    setAttempt((count) => count + 1);
  };

  const panHandlers = usePan({
    axis: 'x',
    shouldStart: () => tabWidth > 0 && items.length > 1,
    onStart: () => {
      draggingRef.current = true;
      pillX.hold((at) => {
        dragStartRef.current = at;
      });
    },
    onMove: (distance) => {
      const next = Math.min(maxX, Math.max(0, dragStartRef.current + distance));
      pillX.set(next);
    },
    onEnd: (distance) => {
      draggingRef.current = false;
      if (tabWidth <= 0) return;
      const rawX = Math.min(maxX, Math.max(0, dragStartRef.current + distance));
      const target = nearestEnabledIndex(items, rawX / tabWidth);
      selectIndex(target, false);
    },
  });

  const bar = (
    <View
      pointerEvents="box-none"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        maxWidth: '100%',
        ...style,
      }}
    >
      <Bar
        {...panHandlers}
        role="tablist"
        aria-label={ariaLabel}
        onLayout={(event: { nativeEvent: { layout: { width: number } } }) => {
          const width = event.nativeEvent.layout.width;
          if (width > 0 && Math.abs(width - barWidth) > 0.5) setBarWidth(width);
        }}
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          height: TAB_BAR_HEIGHT,
          padding: TAB_BAR_PAD,
          borderRadius: radii.pill,
          maxWidth: items.length * 96 + TAB_BAR_PAD * 2,
        }}
      >
        {tabWidth > 0 ? (
          <AnimatedView
            aria-hidden
            pointerEvents="none"
            style={{
              position: 'absolute',
              top: TAB_BAR_PAD,
              bottom: TAB_BAR_PAD,
              start: TAB_BAR_PAD,
              width: tabWidth,
              borderRadius: radii.pill,
              backgroundColor: colors.well,
              ...pillStyle,
              transform: [{ translateX: pillX.along }],
            }}
          />
        ) : null}
        {items.map((item, index) => {
          const selected = item.value === currentValue;
          const tint = selected ? colors.onBarAction : colors.text;
          const hasIcon = item.icon !== undefined && item.icon !== null && item.icon !== false;
          const badgeText =
            typeof item.badge === 'number' && item.badge > 99 ? '99+' : item.badge;
          return (
            <Pressable
              key={item.value}
              role="tab"
              aria-selected={selected}
              aria-disabled={item.disabled || undefined}
              accessibilityState={{ selected, disabled: Boolean(item.disabled) }}
              disabled={item.disabled}
              onPress={() => selectIndex(index, true)}
              style={{
                flex: 1,
                flexDirection: hasIcon ? 'column' : 'row',
                gap: hasIcon ? 0 : 5,
                height: '100%',
                minWidth: 44,
                alignItems: 'center',
                justifyContent: 'center',
                paddingHorizontal: 6,
                borderRadius: radii.pill,
                opacity: item.disabled ? 0.4 : 1,
              }}
            >
              {hasIcon ? (
                <View style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 2 }}>
                  {item.icon}
                </View>
              ) : null}
              <Text
                numberOfLines={1}
                style={{
                  fontSize: 10,
                  lineHeight: 12,
                  fontWeight: selected ? '600' : '500',
                  color: tint,
                }}
              >
                {item.label}
              </Text>
              {badgeText !== undefined ? (
                <View
                  style={{
                    ...(hasIcon ? { position: 'absolute', top: 3, start: '54%' } : undefined),
                    minWidth: 16,
                    height: 16,
                    paddingHorizontal: 4,
                    borderRadius: radii.pill,
                    backgroundColor: colors.danger,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontSize: 10, lineHeight: 12, fontWeight: '700', color: colors.onDanger }}>
                    {badgeText}
                  </Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </Bar>
      {action !== undefined && action !== null && action !== false ? (
        <Bar
          style={{
            minWidth: TAB_BAR_HEIGHT,
            height: TAB_BAR_HEIGHT,
            borderRadius: radii.pill,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {action}
        </Bar>
      ) : null}
    </View>
  );

  return fixed ? <EdgeLayer edge="bottom">{bar}</EdgeLayer> : bar;
}

export interface SearchFieldProps {
  /** Controlled text value. */
  value?: string;
  /** Initial text value when uncontrolled. */
  defaultValue?: string;
  /** Called with the new text on every change. */
  onValueChange?: (value: string) => void;
  /** Called with the current text when submitting from the keyboard. */
  onSubmit?: (value: string) => void;
  /** Shows a Cancel button while focused or non-empty. It clears and blurs the field. */
  cancelable?: boolean;
  /** Called after Cancel is pressed. */
  onCancel?: () => void;
  /** Placeholder text when empty. */
  placeholder?: string;
  /** Disables typing and clearing. */
  disabled?: boolean;
  /** Accessible name for the search input. */
  'aria-label'?: string;
  /** Optional extra style for the root row. */
  style?: NativeStyle;
}

export function SearchField({
  value,
  defaultValue,
  onValueChange,
  onSubmit,
  cancelable = false,
  onCancel,
  placeholder,
  disabled = false,
  'aria-label': ariaLabel,
  style,
}: SearchFieldProps) {
  const { View, Text, TextInput, Pressable, Keyboard, Platform } = getRnPrimitives();
  const { messages } = useMonokNative();
  const { colors, radii } = useLook();
  const inputRef = useRef<{ blur?: () => void; focus?: () => void } | null>(null);
  const [snapshot, send] = useRnMachine(createInputMachine, {
    value,
    defaultValue,
    disabled,
    clearable: true,
    onValueChange,
  });

  const label = ariaLabel ?? messages.search;
  const Control = TextInput ?? Text;
  const showCancel = cancelable && (snapshot.focused || Boolean(snapshot.value));

  return (
    <View
      role="search"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        minWidth: 160,
        ...style,
      }}
    >
      <Bar
        style={{
          flex: 1,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          height: 44,
          paddingStart: 12,
          paddingEnd: 4,
          borderRadius: radii.pill,
          opacity: snapshot.disabled ? 0.5 : 1,
        }}
      >
        <SearchIcon color={colors.onBarSecondary} size={16} />
        <Control
          ref={inputRef}
          role="searchbox"
          accessibilityLabel={label}
          aria-label={label}
          value={snapshot.value}
          editable={!snapshot.disabled}
          placeholder={placeholder ?? messages.search}
          placeholderTextColor={colors.onBarSecondary}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          selectionColor={colors.accent}
          onFocus={() => send({ type: 'FOCUS' })}
          onBlur={() => send({ type: 'BLUR' })}
          onChangeText={(next: string) => send({ type: 'CHANGE', value: next })}
          onSubmitEditing={() => onSubmit?.(snapshot.value)}
          style={{
            // In a browser the glass would otherwise cover it.
            position: 'relative',
            flex: 1,
            height: '100%',
            padding: 0,
            fontSize: 17,
            lineHeight: 22,
            color: colors.text,
            outlineWidth: 0,
          }}
        />
        {snapshot.value && !snapshot.disabled ? (
          <Pressable
            role="button"
            aria-label={messages.clear}
            hitSlop={6}
            onPress={() => {
              send({ type: 'CLEAR' });
              inputRef.current?.focus?.();
            }}
            style={{
              width: 36,
              height: 36,
              borderRadius: radii.pill,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <CrossIcon color={colors.onBarSecondary} size={11} />
          </Pressable>
        ) : null}
      </Bar>
      {showCancel ? (
        <Bar style={{ height: 44, borderRadius: radii.pill }}>
          <Pressable
            role="button"
            onPress={() => {
              send({ type: 'CLEAR' });
              inputRef.current?.blur?.();
              if (Platform.OS !== 'web') Keyboard?.dismiss?.();
              onCancel?.();
            }}
            style={({ pressed }: { pressed: boolean }) => ({
              height: 44,
              paddingHorizontal: 14,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: radii.pill,
              opacity: pressed ? 0.55 : 1,
            })}
          >
            <Text style={{ fontSize: 16, lineHeight: 20, fontWeight: '500', color: colors.text }}>
              {messages.cancel}
            </Text>
          </Pressable>
        </Bar>
      ) : null}
    </View>
  );
}
