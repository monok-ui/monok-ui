import React, { useEffect, cloneElement, isValidElement, useCallback, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import {
  buildListIndexEntries,
  DEFAULT_COLOR_SWATCHES,
  normalizeHexColor,
  type FloatingSide,
  type ListIndexItem,
} from '@monok-ui/core';
import type { NativeStyle } from './design.js';
import { ChevronLeftIcon, ChevronRightIcon, CrossIcon, PlusIcon } from './internal/icons.js';
import { useLook } from './internal/look.js';
import { getAnimatedView, SpringPressable, usePosition } from './internal/motion.js';
import { AnchoredPopup, Bar, FILL, Portal, useBackButton } from './internal/popup.js';
import { useMonokNative } from './provider.js';
import { getRnPrimitives, type RnMeasurable } from './runtime.js';

export type { ListIndexItem };

/* -------------------------------------------------------------------------- */
/*                                 ColorWell                                  */
/* -------------------------------------------------------------------------- */

export interface ColorWellProps {
  /** Controlled hex color (`#RRGGBB`). */
  value?: string;
  /** Initial hex color when uncontrolled. */
  defaultValue?: string;
  /** Called with an uppercase `#RRGGBB` string when a color is selected. */
  onValueChange?: (hex: string) => void;
  /** Accessible name for the color well and swatch group. */
  label?: string;
  /** Preset hex colors displayed inside the panel grid. */
  swatches?: readonly string[];
  /** Disables opening the picker. */
  disabled?: boolean;
  /** Optional style overrides for the trigger button. */
  style?: NativeStyle;
}

const HEX_COMPLETE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

/** Round color swatch button that opens a panel of preset swatches and a hex field. */
export function ColorWell({
  value,
  defaultValue = '#007AFF',
  onValueChange,
  label,
  swatches = DEFAULT_COLOR_SWATCHES,
  disabled = false,
  style,
}: ColorWellProps) {
  const { View, Text, TextInput, Pressable } = getRnPrimitives();
  const { messages, haptics } = useMonokNative();
  const look = useLook();
  const anchorRef = useRef<RnMeasurable | null>(null);
  const [open, setOpen] = useState(false);
  const [innerValue, setInnerValue] = useState(() => normalizeHexColor(defaultValue));
  const currentValue = value !== undefined ? normalizeHexColor(value) : innerValue;
  const [draft, setDraft] = useState(currentValue);
  const normalizedSwatches = useMemo(
    () => swatches.map((hex) => normalizeHexColor(hex)),
    [swatches]
  );

  const close = () => setOpen(false);
  useBackButton(open, close);

  const commit = useCallback(
    (next: string) => {
      const hex = normalizeHexColor(next, currentValue);
      if (value === undefined) setInnerValue(hex);
      setDraft(hex);
      if (hex !== currentValue) onValueChange?.(hex);
    },
    [currentValue, onValueChange, value]
  );

  const handleOpenToggle = () => {
    if (disabled) return;
    setDraft(currentValue);
    setOpen((prev) => !prev);
  };

  const name = label ?? messages.chooseColor;
  const Control = TextInput ?? Text;

  return (
    <>
      <Pressable
        ref={anchorRef}
        data-scope="color-well"
        data-part="trigger"
        role="button"
        accessibilityRole="button"
        aria-label={name}
        accessibilityLabel={name}
        aria-expanded={open}
        aria-disabled={disabled || undefined}
        accessibilityState={{ expanded: open, disabled }}
        disabled={disabled}
        onPress={handleOpenToggle}
        style={{
          width: 44,
          height: 44,
          borderRadius: look.radii.pill,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.4 : 1,
          ...style,
        }}
      >
        <View
          style={{
            width: 30,
            height: 30,
            borderRadius: look.radii.pill,
            borderWidth: 2,
            borderColor: open ? look.colors.accent : look.colors.hairline,
            backgroundColor: look.colors.content,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View
            data-part="preview"
            style={{
              width: 20,
              height: 20,
              borderRadius: look.radii.pill,
              backgroundColor: currentValue,
              borderWidth: 0.5,
              borderColor: look.colors.hairline,
            }}
          />
        </View>
      </Pressable>
      {open ? (
        <AnchoredPopup
          anchorRef={anchorRef}
          side="bottom"
          align="start"
          sideOffset={8}
          onDismiss={close}
          dismissLabel={messages.close}
          panelProps={{ role: 'dialog', 'aria-label': name, style: { padding: 12, minWidth: 244 } }}
        >
          {() => (
            <View style={{ gap: 12 }}>
              <View
                role="radiogroup"
                aria-label={name}
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  width: 44 * 5,
                }}
              >
                {normalizedSwatches.map((hex, index) => {
                  const selected = hex === currentValue;
                  return (
                    <Pressable
                      key={`${hex}-${index}`}
                      role="radio"
                      accessibilityRole="radio"
                      aria-checked={selected}
                      aria-label={hex}
                      accessibilityLabel={hex}
                      accessibilityState={{ checked: selected }}
                      onPress={() => {
                        haptics?.selection?.();
                        commit(hex);
                      }}
                      style={{
                        width: 44,
                        height: 44,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <View
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: look.radii.pill,
                          borderWidth: selected ? 2 : 0,
                          borderColor: look.colors.accent,
                          padding: selected ? 2 : 0,
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <View
                          style={{
                            width: selected ? 24 : 30,
                            height: selected ? 24 : 30,
                            borderRadius: look.radii.pill,
                            backgroundColor: hex,
                            borderWidth: 0.5,
                            borderColor: look.colors.hairline,
                          }}
                        />
                      </View>
                    </Pressable>
                  );
                })}
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  paddingTop: 8,
                  borderTopWidth: 0.5,
                  borderTopColor: look.colors.hairline,
                }}
              >
                <Text style={{ ...look.type.callout, color: look.colors.text, fontWeight: '500' }}>
                  {messages.customColor}
                </Text>
                <Control
                  role="textbox"
                  aria-label={messages.customColor}
                  accessibilityLabel={messages.customColor}
                  value={draft}
                  autoCapitalize="characters"
                  autoCorrect={false}
                  maxLength={7}
                  onChangeText={(text: string) => {
                    const cleaned = text.startsWith('#') ? text : `#${text}`;
                    setDraft(cleaned);
                    if (HEX_COMPLETE.test(cleaned.trim())) {
                      commit(cleaned);
                    }
                  }}
                  onSubmitEditing={() => {
                    if (HEX_COMPLETE.test(draft.trim())) commit(draft);
                    else setDraft(currentValue);
                  }}
                  onBlur={() => {
                    if (HEX_COMPLETE.test(draft.trim())) commit(draft);
                    else setDraft(currentValue);
                  }}
                  style={{
                    width: 96,
                    height: 36,
                    paddingHorizontal: 10,
                    borderRadius: look.radii.control,
                    backgroundColor: look.colors.well,
                    color: look.colors.text,
                    fontSize: 15,
                    fontVariant: ['tabular-nums'],
                    outlineWidth: 0,
                  }}
                />
              </View>
            </View>
          )}
        </AnchoredPopup>
      ) : null}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    Fab                                     */
/* -------------------------------------------------------------------------- */

export type FabPosition = 'bottom-end' | 'bottom-start' | 'bottom-center' | null;

export interface FabItem {
  /** Identifies the action. */
  id: string;
  /** Accessible name and floating label next to the button. */
  label: string;
  /** Icon shown inside the small button. */
  icon: ReactNode;
  /** Called when the action is chosen. */
  onSelect: () => void;
}

export interface FabProps {
  /** Icon shown inside the main button. Defaults to a plus glyph. */
  icon?: ReactNode;
  /** Accessible name of the button; also shown beside the icon when `extended`. */
  label: string;
  /** Shows the label beside the icon in a pill button. */
  extended?: boolean;
  /** Smaller buttons opened above the FAB on press. Turns it into a menu button. */
  items?: readonly FabItem[];
  /** Called when pressed and there are no `items`. */
  onPress?: () => void;
  /** Pins the button to the bottom of the screen, or leaves it in flow when `null`. */
  position?: FabPosition;
  /** Controlled open state when `items` are given. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Optional style overrides for the root container. */
  style?: NativeStyle;
}

/** Floating action button with optional label and speed-dial items that open above it. */
export function Fab({
  icon,
  label,
  extended = false,
  items,
  onPress,
  position = null,
  open,
  defaultOpen = false,
  onOpenChange,
  style,
}: FabProps) {
  const { View, Text, Pressable } = getRnPrimitives();
  const { messages, haptics, tokens, insets } = useMonokNative();
  const look = useLook();
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const hasItems = Boolean(items && items.length > 0);
  const isOpen = hasItems && (open ?? ownOpen);

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange, open]
  );

  useBackButton(isOpen, () => setOpen(false));

  const align =
    position === 'bottom-start' ? 'flex-start' : position === 'bottom-center' ? 'center' : 'flex-end';

  const AnimatedView = getAnimatedView();
  const turn = usePosition(isOpen ? 1 : 0);
  useEffect(() => turn.settle(isOpen ? 1 : 0), [isOpen, turn]);
  const rotate =
    typeof turn.value === 'object' && turn.value.interpolate
      ? turn.value.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] })
      : isOpen
        ? '45deg'
        : '0deg';

  const content = (
    <View
      data-scope="fab"
      data-part="root"
      data-position={position ?? undefined}
      data-open={isOpen ? 'true' : undefined}
      pointerEvents="box-none"
      style={{
        alignItems: align,
        gap: 12,
        ...style,
      }}
    >
      {isOpen && items ? (
        <View
          role="menu"
          aria-label={label}
          pointerEvents="box-none"
          style={{
            flexDirection: 'column-reverse',
            alignItems: align,
            gap: 10,
          }}
        >
          {items.map((item) => (
            <Pressable
              key={item.id}
              role="menuitem"
              accessibilityRole="menuitem"
              onPress={() => {
                haptics?.selection?.();
                setOpen(false);
                item.onSelect();
              }}
              style={{
                flexDirection: position === 'bottom-start' ? 'row-reverse' : 'row',
                alignItems: 'center',
                gap: 10,
                minHeight: 44,
              }}
            >
              <Bar style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: look.radii.pill }}>
                <Text style={{ ...look.type.footnote, fontWeight: '600', color: look.colors.text }}>
                  {item.label}
                </Text>
              </Bar>
              <Bar
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: look.radii.pill,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <View aria-hidden importantForAccessibility="no-hide-descendants">
                  {item.icon}
                </View>
              </Bar>
            </Pressable>
          ))}
        </View>
      ) : null}
      <SpringPressable
        data-part="trigger"
        role="button"
        accessibilityRole="button"
        aria-label={label}
        accessibilityLabel={label}
        aria-expanded={hasItems ? isOpen : undefined}
        accessibilityState={hasItems ? { expanded: isOpen } : undefined}
        onPress={() => {
          haptics?.impactLight?.();
          if (hasItems) setOpen(!isOpen);
          else onPress?.();
        }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          minWidth: 56,
          height: 56,
          paddingHorizontal: extended ? 20 : 0,
          borderRadius: look.radii.pill,
          backgroundColor: look.colors.action,
          boxShadow: '0 6px 18px rgba(0, 0, 0, 0.2)',
        }}
      >
        <AnimatedView style={{ width: 24, height: 24, alignItems: 'center', justifyContent: 'center', transform: [{ rotate }] }}>
          {icon ?? <PlusIcon color={look.colors.onAction} size={22} />}
        </AnimatedView>
        {extended ? (
          <Text style={{ ...look.type.title, fontSize: 15, color: look.colors.onAction }}>
            {label}
          </Text>
        ) : null}
      </SpringPressable>
    </View>
  );

  if (position) {
    return (
      <Portal>
        {isOpen ? (
          <Pressable
            style={FILL}
            focusable={false}
            tabIndex={-1}
            role="button"
            aria-label={messages.close}
            onPress={() => setOpen(false)}
          />
        ) : null}
        <View
          pointerEvents="box-none"
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: insets.bottom + 16,
            paddingHorizontal: 16,
            alignItems: align,
          }}
        >
          {content}
        </View>
      </Portal>
    );
  }

  return content;
}

/* -------------------------------------------------------------------------- */
/*                                    Tip                                     */
/* -------------------------------------------------------------------------- */

export interface TipAction {
  /** Identifies the action button. */
  id: string;
  /** Text of the action button. */
  label: string;
  /** Called when the action is pressed. */
  onSelect: () => void;
}

export interface TipProps {
  /** Element the tip points at. Ignored when `inline`. */
  target?: ReactNode;
  /** Short heading of the hint. */
  title?: ReactNode;
  /** Supporting explanation text. */
  description?: ReactNode;
  /** Optional leading icon. */
  icon?: ReactNode;
  /** Action buttons shown below the text. */
  actions?: readonly TipAction[];
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. Defaults to `true`. */
  defaultOpen?: boolean;
  /** Called when the tip opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Preferred side relative to the target. Flips when space runs out. */
  side?: FloatingSide;
  /** Renders as a plain card inside the page instead of floating with an arrow. */
  inline?: boolean;
  /** Optional style overrides for the card/panel. */
  style?: NativeStyle;
}

/** Contextual hint card that floats with an arrow at its target or sits inline. */
export function Tip({
  target,
  title,
  description,
  icon,
  actions,
  open,
  defaultOpen = true,
  onOpenChange,
  side = 'bottom',
  inline = false,
  style,
}: TipProps) {
  const { View, Text, Pressable } = getRnPrimitives();
  const { messages } = useMonokNative();
  const look = useLook();
  const anchorRef = useRef<RnMeasurable | null>(null);
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const isOpen = open ?? ownOpen;

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setOwnOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange, open]
  );

  const close = () => setOpen(false);
  useBackButton(!inline && isOpen, close);

  const bodyContent = (
    <>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingEnd: 36 }}>
        {icon ? (
          <View style={{ width: 34, height: 34, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            {icon}
          </View>
        ) : null}
        <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
          {title ? (
            typeof title === 'string'
              ? <Text style={{ ...look.type.title, fontSize: 16, lineHeight: 20 }}>{title}</Text>
              : title
          ) : null}
          {description ? (
            typeof description === 'string'
              ? <Text style={look.type.callout}>{description}</Text>
              : description
          ) : null}
        </View>
      </View>
      <Pressable
        data-part="close"
        role="button"
        accessibilityRole="button"
        aria-label={messages.close}
        accessibilityLabel={messages.close}
        onPress={close}
        style={{
          position: 'absolute',
          top: 4,
          end: 4,
          width: 44,
          height: 44,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: 26,
            height: 26,
            borderRadius: look.radii.pill,
            backgroundColor: look.colors.wellStrong,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <CrossIcon color={look.colors.text} size={11} />
        </View>
      </Pressable>
      {actions && actions.length > 0 ? (
        <View
          style={{
            flexDirection: actions.length === 2 ? 'row' : 'column',
            gap: 8,
            marginTop: 14,
          }}
        >
          {actions.map((action) => (
            <Pressable
              key={action.id}
              role="button"
              accessibilityRole="button"
              onPress={action.onSelect}
              style={{
                flex: actions.length === 2 ? 1 : undefined,
                minHeight: 44,
                paddingHorizontal: 16,
                paddingVertical: 10,
                borderRadius: look.radii.pill,
                backgroundColor: look.colors.well,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ ...look.type.callout, fontWeight: '600', color: look.colors.actionText }}>
                {action.label}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </>
  );

  if (inline) {
    if (!isOpen) return null;
    return (
      <View
        data-scope="tip"
        data-part="panel"
        data-inline="true"
        role="region"
        aria-label={typeof title === 'string' ? title : messages.actions}
        style={{
          position: 'relative',
          padding: 16,
          borderRadius: look.radii.card,
          backgroundColor: look.colors.content,
          borderWidth: 0.5,
          borderColor: look.colors.hairline,
          ...style,
        }}
      >
        {bodyContent}
      </View>
    );
  }

  const arrowStyle: NativeStyle =
    side === 'top'
      ? { bottom: -6, alignSelf: 'center', left: '50%', marginLeft: -6 }
      : side === 'left'
        ? { end: -6, top: '50%', marginTop: -6 }
        : side === 'right'
          ? { start: -6, top: '50%', marginTop: -6 }
          : { top: -6, alignSelf: 'center', left: '50%', marginLeft: -6 };

  let triggerNode: ReactNode = null;
  if (isValidElement(target)) {
    const own = target as ReactElement<{ onPress?: () => unknown }>;
    triggerNode = cloneElement(own, {
      onPress: () => {
        setOpen(!isOpen);
        return own.props.onPress?.();
      },
    });
  } else if (target) {
    triggerNode = (
      <Pressable role="button" onPress={() => setOpen(!isOpen)} hitSlop={8}>
        <Text style={{ ...look.type.callout, color: look.colors.actionText }}>{target}</Text>
      </Pressable>
    );
  }

  return (
    <>
      {triggerNode ? (
        <View ref={anchorRef} collapsable={false} style={{ alignSelf: 'flex-start' }}>
          {triggerNode}
        </View>
      ) : null}
      {isOpen ? (
        <AnchoredPopup
          anchorRef={anchorRef}
          side={side}
          align="center"
          sideOffset={10}
          onDismiss={close}
          dismissLabel={messages.close}
          panelProps={{
            role: 'dialog',
            'aria-label': typeof title === 'string' ? title : messages.actions,
            style: { padding: 16, width: 296, maxWidth: 340, ...style },
          }}
        >
          {() => (
            <View style={{ position: 'relative' }}>
              <View
                pointerEvents="none"
                style={{
                  position: 'absolute',
                  width: 12,
                  height: 12,
                  backgroundColor: look.colors.content,
                  borderColor: look.colors.hairline,
                  borderTopWidth: side === 'bottom' || side === 'left' ? 0.5 : 0,
                  borderLeftWidth: side === 'bottom' || side === 'right' ? 0.5 : 0,
                  borderBottomWidth: side === 'top' || side === 'right' ? 0.5 : 0,
                  borderRightWidth: side === 'top' || side === 'left' ? 0.5 : 0,
                  transform: [{ rotate: '45deg' }],
                  ...arrowStyle,
                }}
              />
              {bodyContent}
            </View>
          )}
        </AnchoredPopup>
      ) : null}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 ListIndex                                  */
/* -------------------------------------------------------------------------- */

export interface ListIndexProps {
  /** Ordered section entries to scrub through. */
  items: readonly ListIndexItem[];
  /** Called immediately with the id of the entry under the finger or accessibility action. */
  onSelect: (id: string) => void;
  /** Currently active entry id. */
  activeId?: string;
  /** Accessible name for the index rail. */
  'aria-label'?: string;
  /** Optional style overrides for the rail container. */
  style?: NativeStyle;
}

/** Edge letter rail that supports sliding over entries to jump between sections. */
export function ListIndex({
  items,
  onSelect,
  activeId,
  'aria-label': ariaLabel,
  style,
}: ListIndexProps) {
  const { View, Text, PanResponder } = getRnPrimitives();
  const { messages, haptics } = useMonokNative();
  const look = useLook();
  const [ownId, setOwnId] = useState<string | undefined>(items[0]?.id);
  const [height, setHeight] = useState(0);
  const [scrubbing, setScrubbing] = useState(false);
  const rootRef = useRef<RnMeasurable | null>(null);
  const rectRef = useRef({ y: 0, height: 0 });
  const lastIndexRef = useRef(-1);

  const effectiveId = activeId ?? ownId;
  const activeIndex = Math.max(0, items.findIndex((item) => item.id === effectiveId));
  const activeItem = items[activeIndex];
  const entries = useMemo(() => buildListIndexEntries(items, height), [height, items]);

  const selectIndex = useCallback(
    (index: number) => {
      if (items.length === 0) return;
      const clamped = Math.max(0, Math.min(items.length - 1, index));
      if (clamped === lastIndexRef.current && scrubbing) return;
      lastIndexRef.current = clamped;
      const target = items[clamped];
      if (!target) return;
      if (activeId === undefined) setOwnId(target.id);
      haptics?.selection?.();
      onSelect(target.id);
    },
    [activeId, haptics, items, onSelect, scrubbing]
  );

  const latest = useRef({ selectIndex, count: items.length });
  latest.current = { selectIndex, count: items.length };

  const pan = useMemo(() => {
    if (!PanResponder) return {};
    const pickAt = (pageY: number | undefined) => {
      const { y, height: h } = rectRef.current;
      if (typeof pageY !== 'number' || h <= 0 || latest.current.count === 0) return;
      const ratio = (pageY - y) / h;
      const idx = Math.floor(ratio * latest.current.count);
      latest.current.selectIndex(idx);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: (_ev, gesture) => {
        setScrubbing(true);
        lastIndexRef.current = -1;
        const measured = rootRef.current?.measureInWindow;
        if (measured) {
          measured.call(rootRef.current, (_x, y, _w, h) => {
            rectRef.current = { y, height: h };
            pickAt(gesture.y0);
          });
        } else {
          pickAt(gesture.y0);
        }
      },
      onPanResponderMove: (_ev, gesture) => {
        pickAt(gesture.moveY ?? (gesture.y0 !== undefined ? gesture.y0 + gesture.dy : undefined));
      },
      onPanResponderRelease: () => setScrubbing(false),
      onPanResponderTerminate: () => setScrubbing(false),
    }).panHandlers;
  }, [PanResponder]);

  const bubbleTop =
    items.length > 1 && height > 0
      ? (activeIndex / (items.length - 1)) * Math.max(0, height - 16) + 8
      : height / 2;

  return (
    <View
      ref={rootRef}
      {...pan}
      data-scope="list-index"
      data-part="root"
      data-scrubbing={scrubbing ? 'true' : undefined}
      role="slider"
      accessibilityRole="adjustable"
      aria-label={ariaLabel ?? messages.indexLabel}
      accessibilityLabel={ariaLabel ?? messages.indexLabel}
      aria-valuemin={0}
      aria-valuemax={Math.max(0, items.length - 1)}
      aria-valuenow={activeIndex}
      aria-valuetext={activeItem?.label}
      accessibilityValue={{
        min: 0,
        max: Math.max(0, items.length - 1),
        now: activeIndex,
        text: activeItem?.label,
      }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(event: { nativeEvent: { actionName: string } }) => {
        const name = event.nativeEvent.actionName;
        if (name === 'increment') selectIndex(activeIndex + 1);
        else if (name === 'decrement') selectIndex(activeIndex - 1);
      }}
      onLayout={(event: { nativeEvent?: { layout?: { height?: number } } }) => {
        const h = event.nativeEvent?.layout?.height;
        if (typeof h === 'number') {
          setHeight(h);
          rectRef.current.height = h;
        }
      }}
      style={{
        position: 'relative',
        minWidth: 44,
        minHeight: 64,
        paddingVertical: 4,
        paddingEnd: 4,
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        ...style,
      }}
    >
      {entries.map((entry) =>
        entry.kind === 'dot' ? (
          <View
            key={entry.key}
            style={{
              width: 4,
              height: 4,
              marginEnd: 6,
              borderRadius: look.radii.pill,
              backgroundColor: look.colors.actionText,
              opacity: 0.6,
            }}
          />
        ) : (
          <Text
            key={entry.item.id}
            style={{
              width: 16,
              fontSize: 11,
              lineHeight: 14,
              fontWeight: entry.index === activeIndex ? '700' : '600',
              textAlign: 'center',
              color: look.colors.actionText,
            }}
          >
            {entry.item.label}
          </Text>
        )
      )}
      {scrubbing && activeItem ? (
        <View
          pointerEvents="none"
          data-part="bubble"
          style={{
            position: 'absolute',
            end: 52,
            top: Math.max(0, bubbleTop - 28),
            width: 56,
            height: 56,
            borderRadius: look.radii.pill,
            backgroundColor: look.colors.action,
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 18px rgba(0, 0, 0, 0.2)',
          }}
        >
          <Text style={{ fontSize: 22, fontWeight: '600', color: look.colors.onAction }}>
            {activeItem.label}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  EditMenu                                  */
/* -------------------------------------------------------------------------- */

export interface EditMenuItem {
  /** Identifies the action. */
  id: string;
  /** Visible label of the action. */
  label: string;
  /** Optional leading icon. */
  icon?: ReactNode;
  /** Marks the action as destructive. */
  destructive?: boolean;
  /** Called when the action is chosen. */
  onSelect: () => void;
}

export interface EditMenuProps {
  /** Actions shown in the floating bar above the anchor. */
  items: readonly EditMenuItem[];
  /** Area that opens the bar on a long press. */
  children: ReactNode;
  /** Controlled open state. */
  open?: boolean;
  /** Called when the bar opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Optional style overrides for the anchor wrapper. */
  style?: NativeStyle;
}

const MAX_INLINE_EDIT_ITEMS = 3;

/** Floating glass bar of actions opened by a long press above its anchor. */
export function EditMenu({
  items,
  children,
  open,
  onOpenChange,
  style,
}: EditMenuProps) {
  const { View, Text, Pressable } = getRnPrimitives();
  const { messages, haptics } = useMonokNative();
  const look = useLook();
  const anchorRef = useRef<RnMeasurable | null>(null);
  const [ownOpen, setOwnOpen] = useState(false);
  const [overflowPage, setOverflowPage] = useState(false);
  const isOpen = open ?? ownOpen;
  const scale = usePosition(1);

  const setOpen = useCallback(
    (next: boolean) => {
      if (open === undefined) setOwnOpen(next);
      onOpenChange?.(next);
      if (!next) setOverflowPage(false);
    },
    [onOpenChange, open]
  );

  const close = () => setOpen(false);
  useBackButton(isOpen, close);

  const hasOverflow = items.length > MAX_INLINE_EDIT_ITEMS + 1;
  const shownItems = hasOverflow
    ? overflowPage
      ? items.slice(MAX_INLINE_EDIT_ITEMS)
      : items.slice(0, MAX_INLINE_EDIT_ITEMS)
    : items;

  return (
    <>
      <View ref={anchorRef} collapsable={false} style={{ alignSelf: 'flex-start', ...style }}>
        <Pressable
          onLongPress={() => {
            haptics?.impactLight?.();
            scale.settle(1);
            setOpen(true);
          }}
          delayLongPress={300}
          accessibilityActions={[{ name: 'activate', label: messages.editActions }]}
          onAccessibilityAction={() => setOpen(true)}
        >
          {children}
        </Pressable>
      </View>
      {isOpen ? (
        <AnchoredPopup
          anchorRef={anchorRef}
          side="top"
          align="center"
          sideOffset={8}
          onDismiss={close}
          dismissLabel={messages.close}
          enterFrom={0.85}
          panelProps={{
            role: 'toolbar',
            'aria-label': messages.editActions,
            style: {
              flexDirection: 'row',
              alignItems: 'center',
              height: 44,
              paddingHorizontal: 4,
              borderRadius: look.radii.pill,
            },
          }}
        >
          {() => (
            <View style={{ flexDirection: 'row', alignItems: 'center', height: '100%' }}>
              {hasOverflow && overflowPage ? (
                <>
                  <Pressable
                    role="button"
                    aria-label={messages.back}
                    accessibilityLabel={messages.back}
                    onPress={() => setOverflowPage(false)}
                    style={{
                      width: 44,
                      height: 44,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ChevronLeftIcon color={look.colors.text} size={14} />
                  </Pressable>
                  <View style={{ width: 1, height: 18, backgroundColor: look.colors.hairline }} />
                </>
              ) : null}
              {shownItems.map((item, index) => (
                <React.Fragment key={item.id}>
                  {index > 0 ? (
                    <View style={{ width: 1, height: 18, backgroundColor: look.colors.hairline }} />
                  ) : null}
                  <Pressable
                    role="button"
                    accessibilityRole="button"
                    onPress={() => {
                      haptics?.selection?.();
                      setOpen(false);
                      item.onSelect();
                    }}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      minWidth: 44,
                      height: 44,
                      paddingHorizontal: 14,
                      borderRadius: 20,
                    }}
                  >
                    {item.icon}
                    <Text
                      style={{
                        ...look.type.callout,
                        color: item.destructive ? look.colors.onBarDanger : look.colors.text,
                      }}
                    >
                      {item.label}
                    </Text>
                  </Pressable>
                </React.Fragment>
              ))}
              {hasOverflow && !overflowPage ? (
                <>
                  <View style={{ width: 1, height: 18, backgroundColor: look.colors.hairline }} />
                  <Pressable
                    role="button"
                    aria-label={messages.moreActions}
                    accessibilityLabel={messages.moreActions}
                    onPress={() => setOverflowPage(true)}
                    style={{
                      width: 44,
                      height: 44,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ChevronRightIcon color={look.colors.text} size={14} />
                  </Pressable>
                </>
              ) : null}
            </View>
          )}
        </AnchoredPopup>
      ) : null}
    </>
  );
}
