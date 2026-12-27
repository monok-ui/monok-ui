import React, { cloneElement, isValidElement, useId, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import {
  computeFloatingPosition,
  createCommandPaletteMachine,
  createDialogMachine,
  createMenuMachine,
  type CommandItemSpec,
  type DialogDismissReason,
} from '@monok-ui/core';
import { Button } from './components.js';
import { hiddenFromReaders } from './internal/accessibility.js';
import { CrossIcon, SearchIcon } from './internal/icons.js';
import { useLook } from './internal/look.js';
import { getAnimatedView, useEntrance } from './internal/motion.js';
import { FILL, Panel, Portal, useBackButton, useModal, usePopupStyles } from './internal/popup.js';
import type { NativeMenuEntry, NativeMenuItem } from './popups.js';
import { useMonokNative, useRnMachine } from './provider.js';
import { getRnPrimitives } from './runtime.js';

function Trigger({ element, onPress }: { element: ReactNode; onPress: () => void }) {
  const { View, Pressable, Text } = getRnPrimitives();
  if (isValidElement(element)) {
    const own = element as ReactElement<{ onPress?: () => unknown }>;
    return (
      <View style={{ alignSelf: 'flex-start' }}>
        {cloneElement(own, {
          onPress: () => {
            onPress();
            return own.props.onPress?.();
          },
        })}
      </View>
    );
  }
  return (
    <Pressable role="button" onPress={onPress} hitSlop={10} style={{ alignSelf: 'flex-start' }}>
      <Text style={{ textDecorationLine: 'underline' }}>{element}</Text>
    </Pressable>
  );
}

function Backdrop({ color }: { color: string | undefined }) {
  const AnimatedView = getAnimatedView();
  return <AnimatedView pointerEvents="none" style={{ ...FILL, ...useEntrance(1), backgroundColor: color }} />;
}

export interface NativeAlertDialogProps {
  /** Optional button that opens the confirmation dialog. */
  trigger?: ReactNode;
  /** The question, such as "Delete this project?". */
  title: string;
  /** What happens after confirming. */
  description?: string;
  /** More content under the description. */
  children?: ReactNode;
  /** Text of the confirm button. */
  confirmLabel?: string;
  /** Text of the cancel button. */
  cancelLabel?: string;
  /** Colors the confirm button as danger for irreversible actions. */
  destructive?: boolean;
  /** Runs on confirm. Return a promise to keep the dialog open until resolved. */
  onConfirm?: () => void | Promise<void>;
  /** Called when `onConfirm` throws or rejects. */
  onError?: (error: unknown) => void;
  /** Controlled open state. */
  open?: boolean;
  /** Opens the dialog on first render. */
  defaultOpen?: boolean;
  /** Called when the dialog opens or closes, with the reason. */
  onOpenChange?: (open: boolean, reason?: DialogDismissReason) => void;
}

/** Confirmation dialog requiring an explicit cancel or confirm choice. */
export function AlertDialog({
  trigger,
  title,
  description,
  children,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onError,
  open,
  defaultOpen = false,
  onOpenChange,
}: NativeAlertDialogProps) {
  const { View, Text } = getRnPrimitives();
  const { tokens, messages } = useMonokNative();
  const styles = usePopupStyles();
  const look = useLook();
  const [pending, setPending] = useState(false);
  const [snapshot, send] = useRnMachine(createDialogMachine, {
    open,
    defaultOpen,
    onOpenChange: (next, reason) => {
      if (pending && !next && reason !== 'programmatic') return;
      onOpenChange?.(next, reason);
    },
    closeOnBackdrop: false,
  });
  const covered = useModal(useId(), snapshot.present);
  useBackButton(snapshot.open, () => {
    if (!pending) send({ type: 'REQUEST_CLOSE', reason: 'back-button' });
  });

  return (
    <>
      {trigger ? <Trigger element={trigger} onPress={() => send({ type: 'OPEN' })} /> : null}
      {snapshot.present ? (
        <Portal>
          <View
            style={{ ...FILL, justifyContent: 'center', alignItems: 'center', padding: 20 }}
            data-scope="alert-dialog"
            {...hiddenFromReaders(covered)}
          >
            <Backdrop color={tokens.colors.backdrop} />
            <Panel
              enterFrom={1.12}
              role="alertdialog"
              aria-modal
              accessibilityViewIsModal
              aria-label={title}
              style={{ ...styles.dialog, maxWidth: 400, width: '100%' }}
            >
              <Text role="heading" style={styles.dialogTitle}>
                {title}
              </Text>
              {description ? (
                <Text style={{ ...look.type.callout, marginTop: 6 }}>{description}</Text>
              ) : null}
              {children ? <View style={{ marginTop: 14 }}>{children}</View> : null}
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
                <Button
                  variant="surface"
                  disabled={pending}
                  onPress={() => send({ type: 'REQUEST_CLOSE', reason: 'close-trigger' })}
                >
                  {cancelLabel ?? messages.cancel}
                </Button>
                <Button
                  variant={destructive ? 'danger' : 'primary'}
                  loading={pending}
                  onPress={async () => {
                    setPending(true);
                    try {
                      await onConfirm?.();
                      send({ type: 'REQUEST_CLOSE', reason: 'programmatic' });
                    } catch (err) {
                      onError?.(err);
                    } finally {
                      setPending(false);
                    }
                  }}
                >
                  {confirmLabel ?? messages.confirm}
                </Button>
              </View>
            </Panel>
          </View>
        </Portal>
      ) : null}
    </>
  );
}

const isAction = (entry: NativeMenuEntry): entry is NativeMenuItem =>
  entry.type !== 'separator' && entry.type !== 'label';

export interface NativeContextMenuProps {
  /** Actions, separators and section labels. */
  items: NativeMenuEntry[];
  /** Area that opens the menu on long press. */
  children?: ReactNode;
  /** Called with the chosen item, after its own `onSelect`. */
  onSelect?: (item: NativeMenuItem) => void;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Name of the menu for screen readers. */
  label?: string;
  /** Blocks opening the menu. */
  disabled?: boolean;
}

/** Long-press menu that opens right where the finger touched. */
export function ContextMenu({
  items,
  children,
  onSelect,
  onOpenChange,
  label,
  disabled,
}: NativeContextMenuProps) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { messages, haptics, layerRef } = useMonokNative();
  const styles = usePopupStyles();
  const [point, setPoint] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [layer, setLayer] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);
  const actions = useMemo(() => items.filter(isAction), [items]);
  const [snapshot, send] = useRnMachine(createMenuMachine, {
    items: actions,
    onOpenChange,
    onSelect: (item) => {
      const action = item as NativeMenuItem;
      action.onSelect?.();
      onSelect?.(action);
    },
  });
  const close = () => send({ type: 'CLOSE' });
  useBackButton(snapshot.open, close);

  const openAt = (pageX: number, pageY: number) => {
    if (disabled) return;
    haptics?.impactLight?.();
    layerRef.current?.measureInWindow?.((x, y, width, height) => {
      setLayer({ x, y, width, height });
      setPoint({ x: pageX - x, y: pageY - y });
    });
    if (!layerRef.current?.measureInWindow) setPoint({ x: pageX, y: pageY });
    send({ type: 'OPEN' });
  };

  let placement: Record<string, unknown> = { left: point.x, top: point.y, opacity: 0 };
  if (size && layer) {
    const { x, y } = computeFloatingPosition({
      anchor: { x: point.x, y: point.y, width: 0, height: 0 },
      floating: size,
      viewport: { width: layer.width, height: layer.height },
      side: 'bottom',
      align: 'start',
      sideOffset: 4,
      collisionPadding: 8,
    });
    placement = { left: x, top: y };
  } else if (size) {
    placement = { left: point.x, top: point.y };
  }

  return (
    <>
      <Pressable
        disabled={disabled}
        delayLongPress={350}
        onLongPress={(e: { nativeEvent?: { pageX?: number; pageY?: number } }) => {
          openAt(e.nativeEvent?.pageX ?? 40, e.nativeEvent?.pageY ?? 80);
        }}
        data-scope="context-menu"
        data-part="trigger"
      >
        {children}
      </Pressable>
      {snapshot.present ? (
        <Portal>
          <View style={FILL} pointerEvents="box-none">
            <Pressable
              style={FILL}
              focusable={false}
              tabIndex={-1}
              role="button"
              aria-label={messages.close}
              onPress={close}
            />
            <Panel
              role="menu"
              aria-label={label ?? messages.actions}
              enterFrom={0.6}
              ready={Boolean(size)}
              onLayout={(e: { nativeEvent: { layout: { width: number; height: number } } }) => {
                const { width, height } = e.nativeEvent.layout;
                setSize((prev) =>
                  prev && Math.abs(prev.width - width) < 1 && Math.abs(prev.height - height) < 1 ? prev : { width, height }
                );
              }}
              style={{ ...styles.panel, position: 'absolute', padding: 5, minWidth: 200, ...placement }}
            >
              {items.map((entry, idx) => {
                if (entry.type === 'separator') return <View key={idx} style={styles.separator} />;
                if (entry.type === 'label') {
                  return (
                    <Text key={idx} style={{ ...styles.secondary, paddingHorizontal: 12, paddingTop: 8 }}>
                      {entry.label}
                    </Text>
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
            </Panel>
          </View>
        </Portal>
      ) : null}
    </>
  );
}

export interface NativeCommandPaletteItem extends CommandItemSpec {
  /** Icon before the label. */
  icon?: ReactNode;
  /** Shortcut hint after the label. Display only. */
  shortcut?: ReactNode;
  /** Runs when this command is chosen. */
  onSelect?: () => void;
}

export interface NativeCommandPaletteProps {
  /** Commands to search. */
  items: NativeCommandPaletteItem[];
  /** Optional button that opens the palette. */
  trigger?: ReactNode;
  /** Called with the chosen command, after its own `onSelect`. */
  onSelect?: (item: NativeCommandPaletteItem) => void;
  /** Controlled open state. */
  open?: boolean;
  /** Opens the palette on first render. */
  defaultOpen?: boolean;
  /** Called when the palette opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Controlled search text. */
  query?: string;
  /** Called as the search text changes. */
  onQueryChange?: (query: string) => void;
  /** Name of the palette for screen readers. */
  label?: string;
  /** Text in the empty search field. */
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyLabel?: ReactNode;
}

/** Searchable command modal backed by `createCommandPaletteMachine`. */
export function CommandPalette({
  items,
  trigger,
  onSelect,
  open,
  defaultOpen,
  onOpenChange,
  query,
  onQueryChange,
  label,
  placeholder,
  emptyLabel,
}: NativeCommandPaletteProps) {
  const { View, Pressable, Text, TextInput, ScrollView } = getRnPrimitives();
  const { tokens, messages, haptics } = useMonokNative();
  const styles = usePopupStyles();
  const look = useLook();
  const inputRef = useRef<{ focus?: () => void } | null>(null);
  const commands = useMemo<CommandItemSpec[]>(
    () =>
      items.map((item) => ({
        id: item.id,
        label: item.label,
        keywords: item.keywords,
        group: item.group,
        disabled: item.disabled,
      })),
    [items]
  );
  const [snapshot, send] = useRnMachine(createCommandPaletteMachine, {
    items: commands,
    open,
    defaultOpen,
    onOpenChange,
    query,
    onQueryChange,
    onSelect: ({ id }) => {
      const found = items.find((item) => item.id === id);
      if (!found) return;
      found.onSelect?.();
      onSelect?.(found);
    },
  });
  const close = () => send({ type: 'CLOSE' });
  const covered = useModal(useId(), snapshot.open);
  useBackButton(snapshot.open, close);

  const grouped = useMemo(() => {
    const map = new Map<string, NativeCommandPaletteItem[]>();
    for (const spec of snapshot.filteredItems) {
      const item = items.find((i) => i.id === spec.id);
      if (!item) continue;
      const name = item.group ?? '';
      const list = map.get(name);
      if (list) list.push(item);
      else map.set(name, [item]);
    }
    return Array.from(map.entries());
  }, [snapshot.filteredItems, items]);

  const Control = TextInput ?? Text;
  const List = ScrollView ?? View;

  return (
    <>
      {trigger ? <Trigger element={trigger} onPress={() => send({ type: 'OPEN' })} /> : null}
      {snapshot.open ? (
        <Portal>
          <View
            style={{ ...FILL, justifyContent: 'flex-start', alignItems: 'center', padding: 20, paddingTop: 64 }}
            data-scope="command-palette"
            {...hiddenFromReaders(covered)}
          >
            <Backdrop color={tokens.colors.backdrop} />
            <Pressable
              style={FILL}
              focusable={false}
              tabIndex={-1}
              role="button"
              aria-label={messages.close}
              onPress={close}
            />
            <Panel
              enterFrom={0.96}
              role="dialog"
              aria-modal
              accessibilityViewIsModal
              aria-label={label ?? messages.commands}
              style={{
                ...styles.panel,
                width: '100%',
                maxWidth: 460,
                maxHeight: '80%',
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 10,
                  paddingHorizontal: 14,
                  height: 48,
                  borderBottomWidth: 1,
                  borderBottomColor: look.colors.hairline,
                }}
              >
                <SearchIcon color={look.colors.secondary} size={16} />
                <Control
                  ref={inputRef}
                  autoFocus
                  accessibilityLabel={label ?? messages.commands}
                  aria-label={label ?? messages.commands}
                  value={snapshot.query}
                  placeholder={placeholder ?? messages.commandPlaceholder}
                  placeholderTextColor={look.colors.muted}
                  onChangeText={(text: string) => send({ type: 'SET_QUERY', query: text })}
                  onSubmitEditing={() => send({ type: 'EXECUTE' })}
                  style={{ ...styles.rowText, flex: 1, height: '100%', padding: 0, outlineWidth: 0 }}
                />
                {snapshot.query ? (
                  <Pressable
                    role="button"
                    aria-label={messages.clear}
                    hitSlop={8}
                    onPress={() => send({ type: 'SET_QUERY', query: '' })}
                    style={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}
                  >
                    <CrossIcon color={look.colors.secondary} size={11} />
                  </Pressable>
                ) : null}
              </View>
              <List role="listbox" style={{ maxHeight: 320, padding: 6 }} keyboardShouldPersistTaps="handled">
                {grouped.length === 0 ? (
                  <View style={{ padding: 24, alignItems: 'center' }}>
                    {typeof emptyLabel === 'string' ? (
                      <Text style={look.type.callout}>{emptyLabel}</Text>
                    ) : (
                      (emptyLabel ?? <Text style={look.type.callout}>{messages.noResults}</Text>)
                    )}
                  </View>
                ) : (
                  grouped.map(([groupName, groupItems]) => (
                    <View key={groupName || '__default__'} style={{ marginBottom: 4 }}>
                      {groupName ? (
                        <Text style={{ ...look.type.caption, fontWeight: '600', paddingHorizontal: 12, paddingVertical: 6 }}>
                          {groupName}
                        </Text>
                      ) : null}
                      {groupItems.map((item) => {
                        const active = snapshot.activeId === item.id;
                        return (
                          <Pressable
                            key={item.id}
                            role="option"
                            aria-selected={active}
                            aria-disabled={item.disabled || undefined}
                            disabled={item.disabled}
                            onPress={() => {
                              haptics?.selection?.();
                              send({ type: 'EXECUTE', id: item.id });
                            }}
                            style={({ pressed }: { pressed: boolean }) => ({
                              ...styles.row,
                              ...(pressed || active ? styles.rowActive : undefined),
                              opacity: item.disabled ? 0.45 : 1,
                            })}
                          >
                            {item.icon}
                            <Text style={{ ...styles.rowText, flex: 1 }}>{item.label}</Text>
                            {item.shortcut ? (
                              typeof item.shortcut === 'string' ? (
                                <Text style={look.type.caption}>{item.shortcut}</Text>
                              ) : (
                                item.shortcut
                              )
                            ) : null}
                          </Pressable>
                        );
                      })}
                    </View>
                  ))
                )}
              </List>
            </Panel>
          </View>
        </Portal>
      ) : null}
    </>
  );
}
