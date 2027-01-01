'use client';

import * as React from 'react';
import { createCommandPaletteMachine, type CommandItemSpec } from '@monok-ui/core';
import {
  bindHotkeys,
  createCommandPaletteControl,
  groupCommands,
  toReactProps,
} from '@monok-ui/dom';
import { useMonokI18n } from './i18n.js';
import { useOverlayLayer } from '@monok-ui/adapters/react';
import { SearchIcon } from './internal/icons.js';
import { Portal } from './internal/portal.js';
import { useMergedRef } from '@monok-ui/adapters/react';
import { TriggerSlot } from './internal/trigger.js';
import { useMachine } from './use-machine.js';

export interface CommandPaletteItem extends CommandItemSpec {
  /** Icon before the label. */
  icon?: React.ReactNode;
  /** Keyboard hint after the label. Display only. */
  shortcut?: React.ReactNode;
  /** Runs when this command is chosen. */
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  /** Commands to search. */
  items: CommandPaletteItem[];
  /** Optional button that opens the palette. Text gets wrapped in a button. */
  trigger?: React.ReactNode;
  /** Keys that open and close the palette from anywhere, such as `Mod+K`. `Mod` is Command on a Mac and Ctrl elsewhere. */
  hotkey?: string;
  /** Called with the chosen command, after its own `onSelect`. */
  onSelect?: (item: CommandPaletteItem) => void;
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
  /** Name of the palette for screen readers. Defaults to the built-in word for commands. */
  label?: string;
  /** Text in the empty search field. */
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyLabel?: React.ReactNode;
  /** Class for the panel. */
  className?: string;
}

export const CommandPalette = React.forwardRef<HTMLDivElement, CommandPaletteProps>(
  function CommandPalette(
    {
      items,
      trigger,
      hotkey,
      onSelect,
      open,
      defaultOpen,
      onOpenChange,
      query,
      onQueryChange,
      label,
      placeholder,
      emptyLabel,
      className,
    },
    ref
  ) {
    const id = React.useId();
    const contentRef = React.useRef<HTMLDivElement | null>(null);
    const listRef = React.useRef<HTMLDivElement | null>(null);
    const mergedRef = useMergedRef(ref, contentRef);
    const { messages } = useMonokI18n();
    // The machine only needs what it searches; icons and handlers stay in React.
    const commands = React.useMemo<CommandItemSpec[]>(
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
    const [snapshot, send] = useMachine(createCommandPaletteMachine, {
      items: commands,
      open,
      defaultOpen,
      onOpenChange,
      query,
      onQueryChange,
      onSelect: ({ id: chosen }) => {
        const item = items.find((entry) => entry.id === chosen);
        if (!item) return;
        item.onSelect?.();
        onSelect?.(item);
      },
    });
    const control = React.useMemo(() => createCommandPaletteControl({ id, send }), [id, send]);
    const parts = control.connect(snapshot, {
      label: label ?? messages.commands,
      placeholder: placeholder ?? messages.commandPlaceholder,
    });
    const { onInput, ...input } = toReactProps(parts.input);

    useOverlayLayer({
      id,
      kind: 'dialog',
      open: snapshot.open,
      contentRef,
      onRequestClose: () => send({ type: 'CLOSE' }),
    });
    React.useEffect(() => {
      if (!hotkey) return;
      return bindHotkeys(window, [
        { hotkey, enableInInputs: true, handler: () => send({ type: 'TOGGLE' }) },
      ]);
    }, [hotkey, send]);
    React.useEffect(() => {
      control.reveal(snapshot, listRef.current);
    }, [control, snapshot.open, snapshot.activeId, snapshot.query]);

    return (
      <>
        {trigger ? (
          <TriggerSlot element={trigger} scope="dialog" {...toReactProps(parts.trigger)} />
        ) : null}
        {snapshot.open ? (
          <Portal>
            <div {...toReactProps(parts.backdrop)}>
              <div {...toReactProps(parts.content)} ref={mergedRef} className={className}>
                <div {...toReactProps(parts.search)}>
                  <SearchIcon />
                  <input {...input} onChange={onInput as React.ChangeEventHandler} />
                </div>
                <div {...toReactProps(parts.listbox)} ref={listRef}>
                  {groupCommands(snapshot.filteredItems).map((group, position) => {
                    const own = parts.getGroup(position, group);
                    return (
                      <div key={group.name} {...toReactProps(own.root)}>
                        {group.name ? <div {...toReactProps(own.label)}>{group.name}</div> : null}
                        {group.indexes.map((index) => {
                          const { id: key } = snapshot.filteredItems[index]!;
                          const item = items.find((entry) => entry.id === key);
                          if (!item) return null;
                          return (
                            <div key={key} {...toReactProps(parts.getItem(index))}>
                              {item.icon}
                              <span data-scope="field" data-part="text">
                                {item.label}
                              </span>
                              {item.shortcut ? (
                                <span {...toReactProps(parts.shortcut)}>{item.shortcut}</span>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
                <div {...toReactProps(parts.empty)}>
                  {snapshot.filteredItems.length === 0 ? emptyLabel ?? messages.noResults : null}
                </div>
              </div>
            </div>
          </Portal>
        ) : null}
      </>
    );
  }
);
