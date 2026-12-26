/**
 * Browser behavior of the context menu, the hover card and the command palette, written once for
 * every web framework. Sheet and alert dialog are dialogs, and share `createDialogControl`.
 */
import type {
  CommandItemSpec,
  CommandPaletteEvent,
  CommandPaletteSnapshot,
  HoverCardEvent,
  HoverCardSnapshot,
  MenuEvent,
} from '@monok-ui/core';
import { createBackdropPress, isKeyboardFocus } from './controls.js';
import { scrollItemIntoList, type FloatingPoint } from './floating.js';
import { isImeComposing, type DomPartProps } from './normalize.js';
import { getOverlayManager } from './overlay-manager.js';

const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);
const bool = (value: boolean): 'true' | 'false' => (value ? 'true' : 'false');

/* Context menu */

const LONG_PRESS_MS = 500;
const LONG_PRESS_SLOP = 10;

/**
 * Opens a menu where the user right-clicks, presses long, or uses the menu key. The menu itself comes
 * from `createMenuControl`.
 */
export function createContextMenuArea(config: {
  send: (event: MenuEvent) => void;
  /** Called with the place to open at, before the menu opens. */
  onPoint: (point: FloatingPoint) => void;
}) {
  const { send, onPoint } = config;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let start: FloatingPoint = { x: 0, y: 0 };
  let stopSwallowing = () => {};

  const open = (point: FloatingPoint, focusFirst: boolean) => {
    clearTimeout(timer);
    onPoint(point);
    send({ type: 'OPEN', focusFirst });
  };

  /** Lifting the finger after a long press would click what is under it, such as a link. */
  const swallowClick = (doc: Document) => {
    stopSwallowing();
    const onClick = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
      stopSwallowing();
    };
    const stop = () => stopSwallowing();
    doc.addEventListener('click', onClick, { capture: true });
    doc.addEventListener('pointerdown', stop, { capture: true });
    stopSwallowing = () => {
      doc.removeEventListener('click', onClick, { capture: true });
      doc.removeEventListener('pointerdown', stop, { capture: true });
      stopSwallowing = () => {};
    };
  };

  return {
    /** Call when the component is removed. */
    destroy() {
      clearTimeout(timer);
      stopSwallowing();
    },
    connect(view: { disabled?: boolean }): DomPartProps {
      const cancel = () => clearTimeout(timer);
      return {
        attrs: {
          'data-scope': 'context-menu',
          'data-part': 'area',
          'data-disabled': flag(view.disabled),
        },
        events: view.disabled
          ? undefined
          : {
              contextmenu: (event: MouseEvent) => {
                // An area inside this one has already opened its own menu.
                if (event.defaultPrevented) return;
                event.preventDefault();
                open({ x: event.clientX, y: event.clientY }, false);
              },
              keydown: (event: KeyboardEvent) => {
                if (event.defaultPrevented) return;
                if (event.key !== 'ContextMenu' && !(event.key === 'F10' && event.shiftKey)) return;
                event.preventDefault();
                const { left, right, bottom } = (event.target as HTMLElement).getBoundingClientRect();
                const rtl = getComputedStyle(event.currentTarget as HTMLElement).direction === 'rtl';
                open({ x: rtl ? right : left, y: bottom }, true);
              },
              // Safari on iPhone and iPad sends no `contextmenu` event for a long press.
              pointerdown: (event: PointerEvent) => {
                clearTimeout(timer);
                if (event.pointerType !== 'touch' || !event.isPrimary || event.defaultPrevented) return;
                start = { x: event.clientX, y: event.clientY };
                const doc = (event.currentTarget as HTMLElement).ownerDocument;
                timer = setTimeout(() => {
                  swallowClick(doc);
                  open(start, false);
                }, LONG_PRESS_MS);
              },
              pointermove: (event: PointerEvent) => {
                if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > LONG_PRESS_SLOP) cancel();
              },
              pointerup: cancel,
              pointercancel: cancel,
            },
      };
    },
  };
}

/** Keeps the browser's own menu away from ours. */
export function withoutNativeMenu(content: DomPartProps): DomPartProps {
  return {
    ...content,
    events: { ...content.events, contextmenu: (event: Event) => event.preventDefault() },
  };
}

/* Hover card */

export function connectHoverCard(
  snapshot: HoverCardSnapshot,
  send: (event: HoverCardEvent) => void,
  view: { id: string }
): { trigger: DomPartProps; content: DomPartProps } {
  const enter = (event: PointerEvent) => {
    if (event.pointerType !== 'touch') send({ type: 'POINTER_ENTER' });
  };
  const leave = () => send({ type: 'POINTER_LEAVE' });
  return {
    trigger: {
      attrs: { 'data-state': snapshot.open ? 'open' : 'closed' },
      events: {
        pointerenter: enter,
        pointerleave: leave,
        // The user is about to follow the link, so a card would only be in the way.
        pointerdown: () => send({ type: 'ESCAPE' }),
        focus: (event: FocusEvent) => {
          if (isKeyboardFocus(event.currentTarget as Element)) send({ type: 'FOCUS' });
        },
        blur: () => send({ type: 'BLUR' }),
      },
    },
    content: {
      attrs: { id: view.id, 'data-scope': 'hover-card', 'data-part': 'content', 'data-floating': '' },
      events: { pointerenter: enter, pointerleave: leave },
    },
  };
}

/* Command palette */

export interface CommandPaletteView {
  /** Name of the dialog and its list. */
  label: string;
  placeholder: string;
}

export interface CommandGroup {
  /** Empty for commands without a group. */
  name: string;
  /** Position of each command in `snapshot.filteredItems`. */
  indexes: number[];
}

/** The commands as they are shown: under one heading per group. */
export function groupCommands(items: readonly CommandItemSpec[]): CommandGroup[] {
  const groups: CommandGroup[] = [];
  items.forEach((item, index) => {
    const name = item.group ?? '';
    const last = groups[groups.length - 1];
    if (last && last.name === name) last.indexes.push(index);
    else groups.push({ name, indexes: [index] });
  });
  return groups;
}

export function createCommandPaletteControl(config: {
  id: string;
  send: (event: CommandPaletteEvent) => void;
}) {
  const { id, send } = config;
  const listId = `${id}-list`;
  const backdropPress = createBackdropPress(id, () => send({ type: 'CLOSE' }));
  let byKeyboard = true;
  // Starts noting presses now, so the palette knows where to return focus the first time already.
  getOverlayManager();

  const onKeyDown = (event: KeyboardEvent) => {
    if (isImeComposing(event)) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      byKeyboard = true;
      send({ type: 'NAVIGATE', direction: event.key === 'ArrowDown' ? 'next' : 'prev' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      send({ type: 'EXECUTE' });
    }
  };

  return {
    /** Call after rendering. Keeps the highlighted command in view. */
    reveal(snapshot: CommandPaletteSnapshot, list: HTMLElement | null) {
      if (!snapshot.open || !list || !byKeyboard) return;
      const index = snapshot.filteredItems.findIndex((item) => item.id === snapshot.activeId);
      // The first command brings its heading along.
      if (index <= 0) list.scrollTop = 0;
      else scrollItemIntoList(list, list.ownerDocument.getElementById(`${listId}-${index}`));
    },
    connect(snapshot: CommandPaletteSnapshot, view: CommandPaletteView) {
      const active = snapshot.filteredItems.findIndex((item) => item.id === snapshot.activeId);
      const part = (name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
        attrs: { ...attrs, 'data-scope': 'command-palette', 'data-part': name },
      });
      return {
        trigger: {
          attrs: { 'aria-haspopup': 'dialog', 'aria-expanded': bool(snapshot.open) },
          events: { click: () => send({ type: 'OPEN' }) },
        } satisfies DomPartProps,
        backdrop: {
          attrs: { 'data-scope': 'dialog', 'data-part': 'backdrop', 'data-presentation': 'palette' },
          events: backdropPress,
        } satisfies DomPartProps,
        content: part('content', {
          id,
          role: 'dialog',
          'aria-modal': 'true',
          'aria-label': view.label,
          tabindex: -1,
        }),
        search: part('search'),
        input: {
          attrs: {
            type: 'text',
            role: 'combobox',
            autocomplete: 'off',
            autocapitalize: 'none',
            spellcheck: 'false',
            placeholder: view.placeholder,
            value: snapshot.query,
            'aria-label': view.placeholder,
            'aria-autocomplete': 'list',
            'aria-expanded': 'true',
            'aria-controls': listId,
            'aria-activedescendant': active >= 0 ? `${listId}-${active}` : undefined,
            'data-scope': 'command-palette',
            'data-part': 'input',
          },
          events: {
            input: (event: Event) => {
              byKeyboard = true;
              send({ type: 'SET_QUERY', query: (event.target as HTMLInputElement).value });
            },
            keydown: onKeyDown,
          },
        } satisfies DomPartProps,
        listbox: {
          attrs: {
            id: listId,
            role: 'listbox',
            'aria-label': view.label,
            'data-scope': 'command-palette',
            'data-part': 'list',
          },
          // Keeps focus in the search field while the pointer presses in the list.
          events: { mousedown: (event: Event) => event.preventDefault() },
        } satisfies DomPartProps,
        empty: part('empty', { role: 'status' }),
        shortcut: part('shortcut'),
        getGroup(index: number, group: CommandGroup): { root: DomPartProps; label: DomPartProps } {
          const labelId = `${listId}-group-${index}`;
          return {
            root: part('group', group.name ? { role: 'group', 'aria-labelledby': labelId } : { role: 'none' }),
            label: part('group-label', { id: labelId }),
          };
        },
        getItem(index: number): DomPartProps {
          const item = snapshot.filteredItems[index]!;
          return {
            attrs: {
              id: `${listId}-${index}`,
              role: 'option',
              'aria-selected': bool(index === active),
              'aria-disabled': flag(item.disabled),
              'data-scope': 'command-palette',
              'data-part': 'item',
              'data-highlighted': flag(index === active),
              'data-disabled': flag(item.disabled),
            },
            events: {
              pointermove: () => {
                if (item.disabled || item.id === snapshot.activeId) return;
                byKeyboard = false;
                send({ type: 'SET_ACTIVE', id: item.id });
              },
              click: () => send({ type: 'EXECUTE', id: item.id }),
            },
          };
        },
      };
    },
  };
}
