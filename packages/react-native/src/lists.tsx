import React, { Children, isValidElement, useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { hiddenFromReaders } from '@monok-ui/adapters/react-native';
import { ChevronRightIcon } from './internal/icons.js';
import { useLook } from './internal/look.js';
import { getAnimatedView, usePan, usePosition } from './internal/motion.js';
import { FILL, Panel, Portal, useBackButton, useModal, usePopupStyles } from './internal/popup.js';
import { SwipeListContext, type SwipeListCoordinator } from './internal/swipe-context.js';
import type { NativeStyle } from './design.js';
import { useMonokNative } from './provider.js';
import { getDirection, getRnPrimitives } from './runtime.js';

export interface ListProps {
  /** Small text above the rows. Also names the list when it is a string. */
  header?: ReactNode;
  /** Small text below the rows. */
  footer?: ReactNode;
  /** Puts the rows inside a rounded inset card. Otherwise they stretch edge to edge. */
  inset?: boolean;
  /** Accessible name for the list. */
  'aria-label'?: string;
  /** `ListItem` or `SwipeActions` rows. */
  children?: ReactNode;
  /** Optional extra style for the outer wrapper. */
  style?: NativeStyle;
}

export function List({ header, footer, inset = true, 'aria-label': ariaLabel, children, style }: ListProps) {
  const { View, Text } = getRnPrimitives();
  const { colors, radii, type } = useLook();
  const openRowRef = useRef<{ id: string; close: () => void } | null>(null);

  const coordinator = useMemo<SwipeListCoordinator>(
    () => ({
      claim(id, close) {
        if (openRowRef.current && openRowRef.current.id !== id) {
          openRowRef.current.close();
        }
        openRowRef.current = { id, close };
      },
      release(id) {
        if (openRowRef.current?.id === id) {
          openRowRef.current = null;
        }
      },
    }),
    []
  );

  const rows = Children.toArray(children).filter((child) => isValidElement(child));
  const listName = ariaLabel ?? (typeof header === 'string' ? header : undefined);

  return (
    <SwipeListContext.Provider value={coordinator}>
      <View style={style}>
        {header !== undefined && header !== null && header !== false ? (
          typeof header === 'string' ? (
            <Text style={{ ...type.footnote, paddingHorizontal: 16, paddingBottom: 6 }}>{header}</Text>
          ) : (
            <View style={{ paddingHorizontal: 16, paddingBottom: 6 }}>{header}</View>
          )
        ) : null}
        <View
          role="list"
          aria-label={listName}
          style={{
            backgroundColor: colors.content,
            ...(inset ? { borderRadius: radii.card, overflow: 'hidden' } : undefined),
          }}
        >
          {rows.map((row, index) => (
            <React.Fragment key={isValidElement(row) && row.key != null ? row.key : index}>
              {index > 0 ? (
                <View
                  aria-hidden
                  style={{
                    height: 1,
                    backgroundColor: colors.hairline,
                    marginStart: 16,
                  }}
                />
              ) : null}
              {row}
            </React.Fragment>
          ))}
        </View>
        {footer !== undefined && footer !== null && footer !== false ? (
          typeof footer === 'string' ? (
            <Text style={{ ...type.footnote, paddingHorizontal: 16, paddingTop: 6 }}>{footer}</Text>
          ) : (
            <View style={{ paddingHorizontal: 16, paddingTop: 6 }}>{footer}</View>
          )
        ) : null}
      </View>
    </SwipeListContext.Provider>
  );
}

export interface ListItemProps {
  /** Main text of the row. */
  title: ReactNode;
  /** Smaller text under the title. */
  description?: ReactNode;
  /** Icon or picture at the start. */
  icon?: ReactNode;
  /** Secondary text at the end, such as the current choice. */
  value?: ReactNode;
  /** Control at the end, such as a switch. Rendered beside the pressable area. */
  action?: ReactNode;
  /** Called when the row is pressed. */
  onPress?: () => void;
  /** Shows an arrow at the end. */
  chevron?: boolean;
  /** Marks the current row. */
  selected?: boolean;
  /** Colors the title as a warning. */
  destructive?: boolean;
  /** Shows the row, but it cannot be pressed. */
  disabled?: boolean;
  /** Optional extra content after the row text. */
  children?: ReactNode;
  /** Optional extra style for the outer row wrapper. */
  style?: NativeStyle;
}

export function ListItem({
  title,
  description,
  icon,
  value,
  action,
  onPress,
  chevron = false,
  selected = false,
  destructive = false,
  disabled = false,
  children,
  style,
}: ListItemProps) {
  const { View, Text, Pressable, Platform } = getRnPrimitives();
  const { colors, type } = useLook();
  const AnimatedView = getAnimatedView();
  const flash = usePosition(0);

  const inner = (
    <>
      {icon !== undefined && icon !== null && icon !== false ? (
        <View style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}>{icon}</View>
      ) : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        {typeof title === 'string' || typeof title === 'number' ? (
          <Text style={{ ...type.body, color: destructive ? colors.dangerText : colors.text }}>{title}</Text>
        ) : (
          title
        )}
        {description !== undefined && description !== null && description !== false ? (
          typeof description === 'string' || typeof description === 'number' ? (
            <Text style={type.footnote}>{description}</Text>
          ) : (
            description
          )
        ) : null}
      </View>
      {value !== undefined && value !== null && value !== false ? (
        typeof value === 'string' || typeof value === 'number' ? (
          <Text style={{ ...type.body, color: colors.secondary, maxWidth: '45%' }} numberOfLines={1}>
            {value}
          </Text>
        ) : (
          value
        )
      ) : null}
      {chevron ? <ChevronRightIcon color={colors.muted} size={14} /> : null}
    </>
  );

  const rowStyle: NativeStyle = {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    paddingVertical: 10,
    paddingHorizontal: 16,
    opacity: disabled ? 0.45 : 1,
  };

  return (
    <View
      role="listitem"
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: selected ? colors.well : 'transparent',
        ...style,
      }}
    >
      {onPress ? (
        <Pressable
          role="button"
          aria-current={selected ? true : undefined}
          aria-disabled={disabled || undefined}
          accessibilityState={Platform.OS === 'web' ? { disabled } : { disabled, selected }}
          disabled={disabled}
          onPress={onPress}
          onPressIn={() => {
            if (!disabled) flash.set(1);
          }}
          onPressOut={() => {
            flash.settle(0);
          }}
          style={rowStyle}
        >
          <AnimatedView
            aria-hidden
            pointerEvents="none"
            style={{
              ...FILL,
              backgroundColor: colors.rowActive,
              opacity: flash.value,
            }}
          />
          {inner}
        </Pressable>
      ) : (
        <View aria-current={selected ? true : undefined} style={rowStyle}>
          {inner}
        </View>
      )}
      {action !== undefined && action !== null && action !== false ? (
        <View style={{ paddingEnd: 16, justifyContent: 'center' }}>{action}</View>
      ) : null}
      {children}
    </View>
  );
}

export interface SidebarItem {
  /** Identifies the row. */
  value: string;
  /** Text of the row. */
  label: string;
  /** Icon at the start. */
  icon?: ReactNode;
  /** Small count or label at the end. */
  badge?: string | number;
  /** Shows the row, but it cannot be chosen. */
  disabled?: boolean;
}

export interface SidebarGroup {
  /** Heading of the group. */
  label?: string;
  /** Rows in order. */
  items: readonly SidebarItem[];
  /** Lets the heading fold the group. */
  collapsible?: boolean;
  /** Starts folded. */
  defaultCollapsed?: boolean;
}

export interface SidebarProps {
  /** Name for screen readers. */
  label: string;
  /** Navigation rows in groups. */
  groups: readonly SidebarGroup[];
  /** Controlled chosen row. */
  value?: string;
  /** Initially chosen row when uncontrolled. */
  defaultValue?: string;
  /** Called with the chosen row value. */
  onValueChange?: (value: string) => void;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the sidebar opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Edge of the screen the panel slides from. */
  side?: 'start' | 'end';
  /** Rendered above the groups. */
  header?: ReactNode;
  /** Rendered below the groups. */
  footer?: ReactNode;
  /** Main page content behind the sidebar. */
  children?: ReactNode;
  /** Optional extra style for the outer container. */
  style?: NativeStyle;
}

const SIDEBAR_WIDTH = 260;

function SidebarContent({
  label,
  groups,
  currentValue,
  isOpen,
  side,
  header,
  footer,
  covered,
  folded,
  onToggleGroup,
  onSelectItem,
  onClose,
  onExited,
}: {
  label: string;
  groups: readonly SidebarGroup[];
  currentValue: string | undefined;
  isOpen: boolean;
  side: 'start' | 'end';
  header?: ReactNode;
  footer?: ReactNode;
  covered: boolean;
  folded: ReadonlySet<number>;
  onToggleGroup: (index: number) => void;
  onSelectItem: (value: string) => void;
  onClose: () => void;
  onExited: () => void;
}) {
  const { View, Text, Pressable, ScrollView, Platform } = getRnPrimitives();
  const { messages, insets } = useMonokNative();
  const { colors, radii, type } = useLook();
  const popup = usePopupStyles();
  const AnimatedView = getAnimatedView();
  const [panelWidth, setPanelWidth] = useState(SIDEBAR_WIDTH);
  const closedOffset = side === 'start' ? -panelWidth - 16 : panelWidth + 16;

  const translateX = usePosition(closedOffset);
  const backdropOpacity = usePosition(0);

  useEffect(() => {
    if (isOpen) {
      translateX.settle(0);
      backdropOpacity.settle(1);
    } else {
      backdropOpacity.settle(0);
      translateX.settle(closedOffset, onExited);
    }
  }, [isOpen, closedOffset, translateX, backdropOpacity, onExited]);

  const panHandlers = usePan({
    axis: 'x',
    shouldStart: (gesture) => gesture.dx * getDirection() * (side === 'start' ? 1 : -1) < 0,
    onMove: (distance) => {
      const clamped =
        side === 'start'
          ? Math.min(0, Math.max(closedOffset, distance))
          : Math.max(0, Math.min(closedOffset, distance));
      translateX.set(clamped);
      const progress = panelWidth > 0 ? 1 - Math.abs(clamped) / panelWidth : 1;
      backdropOpacity.set(Math.max(0, Math.min(1, progress)));
    },
    onEnd: (distance, speed) => {
      const towardClose = side === 'start' ? -distance : distance;
      const closeSpeed = side === 'start' ? -speed : speed;
      if (towardClose > panelWidth / 3 || closeSpeed > 300) {
        onClose();
      } else {
        translateX.settle(0);
        backdropOpacity.settle(1);
      }
    },
  });

  const ListContainer = ScrollView ?? View;

  return (
    <View style={FILL} {...hiddenFromReaders(covered)}>
      <AnimatedView
        pointerEvents="none"
        style={{
          ...FILL,
          backgroundColor: colors.backdrop,
          opacity: backdropOpacity.value,
        }}
      />
      <Pressable
        style={FILL}
        focusable={false}
        tabIndex={-1}
        role="button"
        aria-label={messages.close}
        onPress={onClose}
      />
      <AnimatedView
        {...panHandlers}
        onLayout={(event: { nativeEvent: { layout: { width: number } } }) => {
          const w = event.nativeEvent.layout.width;
          if (w > 0 && Math.abs(w - panelWidth) > 1) setPanelWidth(w);
        }}
        style={{
          position: 'absolute',
          top: insets.top + 8,
          bottom: insets.bottom + 8,
          [side === 'start' ? 'start' : 'end']: 8,
          width: SIDEBAR_WIDTH,
          maxWidth: '82%',
          transform: [{ translateX: translateX.along }],
        }}
      >
        <Panel
          enterFrom={1}
          role="dialog"
          aria-modal
          accessibilityViewIsModal
          aria-label={label}
          style={{
            ...popup.panel,
            flex: 1,
            borderRadius: radii.card,
            overflow: 'hidden',
          }}
        >
          {header !== undefined && header !== null && header !== false ? (
            <View style={{ padding: 12 }}>{header}</View>
          ) : null}
          <ListContainer style={{ flex: 1 }} contentContainerStyle={{ padding: 8, gap: 12 }}>
            {groups.map((group, groupIndex) => {
              const shown = !folded.has(groupIndex);
              return (
                <View key={groupIndex} style={{ gap: 2 }}>
                  {group.label && group.collapsible ? (
                    <Pressable
                      role="button"
                      aria-expanded={shown}
                      accessibilityState={{ expanded: shown }}
                      onPress={() => onToggleGroup(groupIndex)}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        minHeight: 44,
                        paddingHorizontal: 10,
                      }}
                    >
                      <Text style={{ ...type.caption, fontWeight: '600' }}>{group.label}</Text>
                      <View style={{ transform: [{ rotate: shown ? '90deg' : '0deg' }] }}>
                        <ChevronRightIcon color={colors.onBarSecondary} size={12} />
                      </View>
                    </Pressable>
                  ) : group.label ? (
                    <Text style={{ ...type.caption, fontWeight: '600', paddingHorizontal: 10, paddingVertical: 6 }}>
                      {group.label}
                    </Text>
                  ) : null}
                  {shown
                    ? group.items.map((item) => {
                        const selected = item.value === currentValue;
                        return (
                          <Pressable
                            key={item.value}
                            role="button"
                            aria-current={selected ? 'page' : undefined}
                            aria-disabled={item.disabled || undefined}
                            accessibilityState={
                              Platform.OS === 'web'
                                ? { disabled: Boolean(item.disabled) }
                                : { selected, disabled: Boolean(item.disabled) }
                            }
                            disabled={item.disabled}
                            onPress={() => {
                              if (item.disabled) return;
                              onSelectItem(item.value);
                            }}
                            style={({ pressed }: { pressed: boolean }) => ({
                              flexDirection: 'row',
                              alignItems: 'center',
                              gap: 10,
                              minHeight: 44,
                              paddingHorizontal: 10,
                              paddingVertical: 8,
                              borderRadius: 14,
                              backgroundColor: selected || pressed ? colors.rowActive : 'transparent',
                              opacity: item.disabled ? 0.45 : 1,
                            })}
                          >
                            {item.icon !== undefined && item.icon !== null && item.icon !== false ? (
                              <View style={{ width: 20, height: 20, alignItems: 'center', justifyContent: 'center' }}>
                                {item.icon}
                              </View>
                            ) : null}
                            <Text
                              numberOfLines={1}
                              style={{
                                flex: 1,
                                fontSize: 16,
                                lineHeight: 20,
                                fontWeight: selected ? '600' : '400',
                                color: colors.text,
                              }}
                            >
                              {item.label}
                            </Text>
                            {item.badge !== undefined ? (
                              <Text style={{ fontSize: 13, lineHeight: 18, color: colors.onBarSecondary }}>
                                {item.badge}
                              </Text>
                            ) : null}
                          </Pressable>
                        );
                      })
                    : null}
                </View>
              );
            })}
          </ListContainer>
          {footer !== undefined && footer !== null && footer !== false ? (
            <View style={{ padding: 12 }}>{footer}</View>
          ) : null}
        </Panel>
      </AnimatedView>
    </View>
  );
}

function SidebarOverlay(props: Parameters<typeof SidebarContent>[0]) {
  return (
    <Portal>
      <SidebarContent {...props} />
    </Portal>
  );
}

export function Sidebar({
  label,
  groups,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  side = 'start',
  header,
  footer,
  children,
  style,
}: SidebarProps) {
  const { View } = getRnPrimitives();
  const modalId = useId();

  const [ownValue, setOwnValue] = useState(defaultValue);
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const [folded, setFolded] = useState<ReadonlySet<number>>(
    () => new Set(groups.flatMap((group, index) => (group.collapsible && group.defaultCollapsed ? [index] : [])))
  );

  const isOpen = open ?? ownOpen;
  const currentValue = value ?? ownValue;
  const [mounted, setMounted] = useState(isOpen);

  useEffect(() => {
    if (isOpen) setMounted(true);
  }, [isOpen]);

  const close = useCallback(() => {
    if (open === undefined) setOwnOpen(false);
    onOpenChange?.(false);
  }, [open, onOpenChange]);

  const handleExited = useCallback(() => {
    setMounted(false);
  }, []);

  const toggleGroup = useCallback((groupIndex: number) => {
    setFolded((previous) => {
      const next = new Set(previous);
      if (!next.delete(groupIndex)) next.add(groupIndex);
      return next;
    });
  }, []);

  const selectItem = useCallback(
    (nextValue: string) => {
      if (value === undefined) setOwnValue(nextValue);
      onValueChange?.(nextValue);
      close();
    },
    [value, onValueChange, close]
  );

  const covered = useModal(modalId, isOpen);
  useBackButton(isOpen, close);

  return (
    <View style={{ flex: 1, ...style }}>
      {children}
      {mounted ? (
        <SidebarOverlay
          label={label}
          groups={groups}
          currentValue={currentValue}
          isOpen={isOpen}
          side={side}
          header={header}
          footer={footer}
          covered={covered}
          folded={folded}
          onToggleGroup={toggleGroup}
          onSelectItem={selectItem}
          onClose={close}
          onExited={handleExited}
        />
      ) : null}
    </View>
  );
}
