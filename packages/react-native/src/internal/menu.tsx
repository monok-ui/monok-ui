import React, { useEffect, useMemo, useState } from 'react';
import { createMenuMachine } from '@monok-ui/core';
import type { NativeMenuEntry, NativeMenuItem, NativeMenuSubmenu } from '../popups.js';
import { useMonokNative, useRnMachine } from '../provider.js';
import { getRnPrimitives } from '../runtime.js';
import { ChevronLeftIcon, ChevronRightIcon } from './icons.js';
import { useLook } from './look.js';
import { useBackButton, usePopupStyles } from './popup.js';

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

interface MenuOptions {
  items: NativeMenuEntry[];
  onSelect?: (item: NativeMenuItem) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** State and rows of a menu. A submenu takes the place of the rows, with a way back at the top. */
export function useMenu({ items, onSelect, ...openProps }: MenuOptions) {
  const { View, Pressable, Text } = getRnPrimitives();
  const { haptics, messages } = useMonokNative();
  const look = useLook();
  const styles = usePopupStyles();
  const [path, setPath] = useState<string[]>([]);
  const level = useMemo(() => resolveLevel(items, path), [items, path]);
  const actions = useMemo(() => level.items.filter(isAction), [level.items]);
  const [snapshot, send] = useRnMachine(createMenuMachine, {
    ...openProps,
    items: actions,
    onOpenChange: openProps.onOpenChange,
    onSelect: (item) => {
      const action = item as NativeMenuItem;
      action.onSelect?.();
      onSelect?.(action);
    },
  });
  const close = () => send({ type: 'CLOSE' });
  useEffect(() => {
    if (!snapshot.open) setPath([]);
  }, [snapshot.open]);
  useBackButton(snapshot.open, () => {
    if (path.length > 0) setPath((prev) => prev.slice(0, -1));
    else close();
  });

  return {
    open: snapshot.open,
    present: snapshot.present,
    show: () => send({ type: 'OPEN' }),
    toggle: () => send({ type: 'TOGGLE' }),
    close,
    content: (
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
    ),
  };
}
