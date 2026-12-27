import React, { cloneElement, isValidElement, useId, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import {
  createDialogMachine,
  createMenuMachine,
  createPopoverMachine,
  createTooltipMachine,
  type DialogDismissReason,
  type FloatingAlign,
  type FloatingSide,
  type MenuItemSpec,
} from '@monok-ui/core';
import { hiddenFromReaders } from './internal/accessibility.js';
import { ChevronLeftIcon, ChevronRightIcon, CrossIcon } from './internal/icons.js';
import { useLook } from './internal/look.js';
import { getAnimatedView, useEntrance } from './internal/motion.js';
import { AnchoredPopup, FILL, Panel, Portal, useBackButton, useModal, usePopupStyles } from './internal/popup.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives, type RnMeasurable } from './runtime.js';

interface TriggerProps {
  anchorRef?: React.RefObject<RnMeasurable | null>;
  element: ReactNode;
  onPress: () => void;
  expanded?: boolean;
}

/** Adds the opening press to the caller's own button, and wraps it so it can be measured. */
function Trigger({ anchorRef, element, onPress, expanded }: TriggerProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  let content: ReactNode;
  if (isValidElement(element)) {
    const own = element as ReactElement<{ onPress?: () => unknown }>;
    content = cloneElement(own, {
      onPress: () => {
        onPress();
        return own.props.onPress?.();
      },
    });
  } else {
    content = (
      <Pressable role="button" aria-expanded={expanded} onPress={onPress} hitSlop={10}>
        <Text style={{ textDecorationLine: 'underline' }}>{element}</Text>
      </Pressable>
    );
  }
  return (
    <View ref={anchorRef} collapsable={false} style={{ alignSelf: 'flex-start' }}>
      {content}
    </View>
  );
}

interface PlacementProps {
  /** Preferred side. Flips when there is no room. */
  side?: FloatingSide;
  /** Alignment along the trigger. */
  align?: FloatingAlign;
}

interface OpenProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export interface NativeMenuItem extends MenuItemSpec {
  type?: 'item';
  icon?: ReactNode;
  /** Runs when this item is chosen. */
  onSelect?: () => void;
}

export interface NativeMenuSubmenu {
  type: 'submenu';
  /** Identifies the submenu. */
  id: string;
  /** Label of the row that opens the submenu. */
  label: string;
  /** Optional leading icon. */
  icon?: ReactNode;
  /** Disables opening the submenu. */
  disabled?: boolean;
  /** Entries shown when this submenu is opened. */
  items: NativeMenuEntry[];
}

export type NativeMenuEntry =
  | NativeMenuItem
  | NativeMenuSubmenu
  | { type: 'separator' }
  | { type: 'label'; label: string };

const isAction = (entry: NativeMenuEntry): entry is NativeMenuItem =>
  entry.type !== 'separator' && entry.type !== 'label' && entry.type !== 'submenu';

function resolveLevel(root: NativeMenuEntry[], path: string[]): { items: NativeMenuEntry[]; parentLabel?: string } {
  let items = root;
  let parentLabel: string | undefined;
  for (const id of path) {
    const match = items.find((entry): entry is NativeMenuSubmenu => entry.type === 'submenu' && entry.id === id);
    if (!match) break;
    parentLabel = match.label;
    items = match.items;
  }
  return { items, parentLabel };
}

export interface NativeDropdownMenuProps extends OpenProps, PlacementProps {
  /** The button that opens the menu. */
  trigger: ReactNode;
  /** Actions, submenus, separators and section labels. */
  items: NativeMenuEntry[];
  /** Called with the chosen item, after its own `onSelect`. */
  onSelect?: (item: NativeMenuItem) => void;
}

export function DropdownMenu({
  trigger,
  items,
  onSelect,
  side = 'bottom',
  align = 'start',
  ...openProps
}: NativeDropdownMenuProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { haptics, messages } = useMonokNative();
  const look = useLook();
  const styles = usePopupStyles();
  const anchorRef = useRef<RnMeasurable | null>(null);
  const [path, setPath] = useState<string[]>([]);
  const level = useMemo(() => resolveLevel(items, path), [items, path]);
  const actions = useMemo(() => level.items.filter(isAction), [level.items]);
  const [snapshot, send] = useRnMachine(createMenuMachine, {
    ...openProps,
    items: actions,
    onOpenChange: (next) => {
      if (!next) setPath([]);
      openProps.onOpenChange?.(next);
    },
    onSelect: (item) => {
      const action = item as NativeMenuItem;
      action.onSelect?.();
      onSelect?.(action);
    },
  });
  const close = () => {
    setPath([]);
    send({ type: 'CLOSE' });
  };
  useBackButton(snapshot.open, () => {
    if (path.length > 0) setPath((prev) => prev.slice(0, -1));
    else close();
  });

  return (
    <>
      <Trigger
        anchorRef={anchorRef}
        element={trigger}
        expanded={snapshot.open}
        onPress={() => send({ type: 'TOGGLE' })}
      />
      {snapshot.present ? (
        <AnchoredPopup
          anchorRef={anchorRef}
          side={side}
          align={align}
          sideOffset={6}
          onDismiss={close}
          dismissLabel={messages.close}
          enterFrom={0.4}
          panelProps={{ role: 'menu', style: { padding: 5, minWidth: 200 } }}
        >
          {() => (
            <>
              {path.length > 0 ? (
                <>
                  <Pressable
                    role="menuitem"
                    aria-label={messages.back}
                    accessibilityLabel={messages.back}
                    onPress={() => {
                      haptics?.selection?.();
                      setPath((prev) => prev.slice(0, -1));
                    }}
                    style={({ pressed }: { pressed: boolean }) => ({
                      ...styles.row,
                      ...(pressed ? styles.rowActive : undefined),
                      minHeight: 44,
                    })}
                  >
                    <ChevronLeftIcon color={look.colors.secondary} size={13} />
                    <Text style={{ ...styles.rowText, fontWeight: '600' }}>
                      {level.parentLabel ?? messages.back}
                    </Text>
                  </Pressable>
                  <View style={styles.separator} />
                </>
              ) : null}
              {level.items.map((entry, index) => {
                if (entry.type === 'separator') return <View key={index} style={styles.separator} />;
                if (entry.type === 'label') {
                  return (
                    <Text key={index} style={{ ...styles.secondary, paddingHorizontal: 12, paddingTop: 8 }}>
                      {entry.label}
                    </Text>
                  );
                }
                if (entry.type === 'submenu') {
                  return (
                    <Pressable
                      key={entry.id}
                      role="menuitem"
                      aria-haspopup="menu"
                      aria-disabled={entry.disabled || undefined}
                      disabled={entry.disabled}
                      onPress={() => {
                        haptics?.selection?.();
                        setPath((prev) => [...prev, entry.id]);
                      }}
                      style={({ pressed }: { pressed: boolean }) => ({
                        ...styles.row,
                        ...(pressed ? styles.rowActive : undefined),
                        minHeight: 44,
                        opacity: entry.disabled ? 0.45 : 1,
                      })}
                    >
                      {entry.icon}
                      <Text style={{ ...styles.rowText, flex: 1 }}>{entry.label}</Text>
                      <ChevronRightIcon color={look.colors.secondary} size={13} />
                    </Pressable>
                  );
                }
                return (
                  <Pressable
                    key={entry.id}
                    role="menuitem"
                    aria-disabled={entry.disabled || undefined}
                    disabled={entry.disabled}
                    onPress={() => {
                      haptics?.selection?.();
                      send({ type: 'SELECT', id: entry.id });
                    }}
                    style={({ pressed }: { pressed: boolean }) => ({
                      ...styles.row,
                      ...(pressed ? styles.rowActive : undefined),
                      minHeight: 44,
                      opacity: entry.disabled ? 0.45 : 1,
                    })}
                  >
                    {entry.icon}
                    <Text style={{ ...styles.rowText, ...(entry.destructive ? styles.danger : undefined) }}>
                      {entry.label}
                    </Text>
                  </Pressable>
                );
              })}
            </>
          )}
        </AnchoredPopup>
      ) : null}
    </>
  );
}

type SlotContent = ReactNode | ((api: { close: () => void }) => ReactNode);

const renderSlot = (slot: SlotContent, close: () => void) =>
  typeof slot === 'function' ? slot({ close }) : slot;

function asText(content: ReactNode, style: Record<string, unknown>): ReactNode {
  const { Text } = getRnPrimitives();
  return typeof content === 'string' ? <Text style={style}>{content}</Text> : content;
}

export interface NativePopoverProps extends OpenProps, PlacementProps {
  /** The button that opens the popover. */
  trigger: ReactNode;
  /** Popover content. A function receives `close`. */
  children?: SlotContent;
  'aria-label'?: string;
}

export function Popover({
  trigger,
  children,
  side = 'bottom',
  align = 'start',
  'aria-label': ariaLabel,
  ...openProps
}: NativePopoverProps) {
  const { messages } = useMonokNative();
  const styles = usePopupStyles();
  const anchorRef = useRef<RnMeasurable | null>(null);
  const [snapshot, send] = useRnMachine(createPopoverMachine, openProps);
  const close = () => send({ type: 'CLOSE' });
  useBackButton(snapshot.open, close);

  return (
    <>
      <Trigger
        anchorRef={anchorRef}
        element={trigger}
        expanded={snapshot.open}
        onPress={() => send({ type: 'TOGGLE' })}
      />
      {snapshot.present ? (
        <AnchoredPopup
          anchorRef={anchorRef}
          side={side}
          align={align}
          sideOffset={8}
          onDismiss={close}
          dismissLabel={messages.close}
          enterFrom={0.4}
          panelProps={{ role: 'dialog', 'aria-label': ariaLabel, style: { padding: 16, minWidth: 220 } }}
        >
          {() => asText(renderSlot(children, close), styles.rowText)}
        </AnchoredPopup>
      ) : null}
    </>
  );
}

export interface NativeTooltipProps extends PlacementProps {
  /** Short text. Never put the only copy of important information here. */
  content: string;
  /** The element the tooltip describes. It must accept `onLongPress` and `onPressOut`. */
  children: ReactElement;
  /** How long the tooltip stays after the finger lifts, in milliseconds. */
  durationMs?: number;
}

export function Tooltip({
  content,
  children,
  side = 'top',
  align = 'center',
  durationMs = 1500,
}: NativeTooltipProps) {
  const { Text, View } = getRnPrimitives();
  const styles = usePopupStyles();
  const anchorRef = useRef<RnMeasurable | null>(null);
  const [snapshot, send] = useRnMachine(createTooltipMachine, { closeDelayMs: durationMs });
  const leave = () => send({ type: 'POINTER_LEAVE' });

  return (
    <>
      <View ref={anchorRef} collapsable={false} style={{ alignSelf: 'flex-start' }}>
        {cloneElement(children as ReactElement<Record<string, unknown>>, {
          accessibilityHint: content,
          onLongPress: () => send({ type: 'OPEN_NOW' }),
          onPressOut: leave,
          onHoverIn: () => send({ type: 'POINTER_ENTER' }),
          onHoverOut: leave,
        })}
      </View>
      {snapshot.open ? (
        <AnchoredPopup
          anchorRef={anchorRef}
          side={side}
          align={align}
          sideOffset={8}
          panelProps={{ role: 'tooltip', pointerEvents: 'none', style: { borderWidth: 0, ...styles.tooltip } }}
        >
          {() => <Text style={styles.tooltipText}>{content}</Text>}
        </AnchoredPopup>
      ) : null}
    </>
  );
}

/** Darkens the app behind a dialog. */
function Backdrop({ color }: { color: string | undefined }) {
  const AnimatedView = getAnimatedView();
  return <AnimatedView pointerEvents="none" style={{ ...FILL, ...useEntrance(1), backgroundColor: color }} />;
}

export interface NativeDialogProps {
  /** Optional button that opens the dialog. */
  trigger?: ReactNode;
  /** Heading, also used as the accessible name. */
  title: string;
  /** One or two sentences under the title. */
  description?: string;
  /** Dialog body. A function receives `close`. */
  children?: SlotContent;
  /** Action row at the bottom. A function receives `close`. */
  footer?: SlotContent;
  /** Maximum width: 400, 520 or 720 pixels. `full` covers the screen. */
  size?: 'sm' | 'md' | 'lg' | 'full';
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, reason?: DialogDismissReason) => void;
  /** Shows the close button in the corner. */
  closeButton?: boolean;
  /** Closes on a touch outside. */
  closeOnBackdrop?: boolean;
}

export function Dialog({
  trigger,
  title,
  description,
  children,
  footer,
  size = 'sm',
  closeButton = true,
  closeOnBackdrop = true,
  ...openProps
}: NativeDialogProps) {
  const { View, Pressable, Text, ScrollView } = getRnPrimitives();
  const { tokens, messages, insets } = useMonokNative();
  const look = useLook();
  const styles = usePopupStyles();
  const [snapshot, send] = useRnMachine(createDialogMachine, { ...openProps, closeOnBackdrop });
  const close = () => send({ type: 'REQUEST_CLOSE', reason: 'close-trigger' });
  useBackButton(snapshot.open, () => send({ type: 'REQUEST_CLOSE', reason: 'back-button' }));
  const covered = useModal(useId(), snapshot.present);
  const Body = ScrollView ?? View;
  const isFull = size === 'full';
  const maxWidth = size === 'lg' ? 720 : size === 'md' ? 520 : 440;

  return (
    <>
      {trigger ? <Trigger element={trigger} onPress={() => send({ type: 'OPEN' })} /> : null}
      {snapshot.present ? (
        <Portal>
          <View
            style={{ ...FILL, justifyContent: 'center', alignItems: 'center', padding: isFull ? 0 : 20 }}
            data-scope="dialog"
            {...hiddenFromReaders(covered)}
          >
            {!isFull ? <Backdrop color={tokens.colors.backdrop} /> : null}
            {!isFull ? (
              <Pressable
                style={FILL}
                focusable={false}
                tabIndex={-1}
                role="button"
                aria-label={messages.close}
                onPress={() => send({ type: 'REQUEST_CLOSE', reason: 'backdrop' })}
              />
            ) : null}
            <Panel
              enterFrom={isFull ? 1 : 1.12}
              role="dialog"
              aria-modal
              accessibilityViewIsModal
              aria-label={title}
              data-size={size}
              style={
                isFull
                  ? {
                      ...styles.dialog,
                      width: '100%',
                      height: '100%',
                      maxWidth: undefined,
                      maxHeight: undefined,
                      borderRadius: 0,
                      backgroundColor: look.colors.canvas,
                      paddingTop: insets.top + 20,
                      paddingBottom: insets.bottom + 20,
                      paddingHorizontal: 20,
                      boxShadow: 'none',
                    }
                  : { ...styles.dialog, maxWidth, maxHeight: '100%' }
              }
            >
              <Text role="heading" style={{ ...styles.dialogTitle, paddingEnd: closeButton ? 44 : 0 }}>
                {title}
              </Text>
              {description ? (
                <Text style={{ ...styles.secondary, fontSize: 15, lineHeight: 21, marginTop: 6 }}>
                  {description}
                </Text>
              ) : null}
              {children ? (
                <Body
                  style={{ flexGrow: isFull ? 1 : 0, marginTop: 16 }}
                  {...(ScrollView
                    ? { contentContainerStyle: { gap: 16 }, keyboardShouldPersistTaps: 'handled' }
                    : undefined)}
                >
                  {asText(renderSlot(children, close), styles.rowText)}
                </Body>
              ) : null}
              {footer ? (
                <View
                  style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}
                >
                  {renderSlot(footer, close)}
                </View>
              ) : null}
              {closeButton ? (
                <Pressable
                  role="button"
                  aria-label={messages.close}
                  hitSlop={8}
                  onPress={close}
                  style={{
                    ...styles.close,
                    position: 'absolute',
                    top: isFull ? insets.top + 14 : 14,
                    end: 14,
                  }}
                >
                  <CrossIcon color={tokens.colors.fgSecondary} />
                </Pressable>
              ) : null}
            </Panel>
          </View>
        </Portal>
      ) : null}
    </>
  );
}
