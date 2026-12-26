/**
 * Browser behavior of the popup components, written once for every web framework.
 * A control turns a machine snapshot into attributes and event handlers for each part.
 * Adapters render the parts, and bind `bindFloating` and the overlay layer while the popup is open.
 */
import type {
  ComboboxEvent,
  ComboboxOption,
  ComboboxSnapshot,
  DialogEvent,
  DialogSnapshot,
  MenuEvent,
  MenuItemSpec,
  MenuSnapshot,
  PopoverEvent,
  PopoverSnapshot,
  SelectEvent,
  SelectOptionSpec,
  SelectSnapshot,
  TooltipEvent,
  TooltipSnapshot,
} from '@monok-ui/core';
import { connectDialog } from './connectors.js';
import { connectField, type FieldParts, type FieldView } from './field.js';
import { scrollItemIntoList } from './floating.js';
import { isImeComposing, type CanonicalEvents, type DomPartProps } from './normalize.js';
import { getOverlayManager, type OverlayLayerConfig } from './overlay-manager.js';

type LayerPolicy = Pick<
  OverlayLayerConfig,
  'modal' | 'trapFocus' | 'lockScroll' | 'restoreFocus' | 'closeOnOutsidePointer'
>;

/** How each kind of popup takes part in the page-wide overlay stack. */
export const OVERLAY_POLICY = {
  listbox: { modal: false, trapFocus: false, lockScroll: false, restoreFocus: false, closeOnOutsidePointer: true },
  menu: { modal: false, trapFocus: false, lockScroll: false, restoreFocus: true, closeOnOutsidePointer: true },
  popover: { modal: false, trapFocus: true, lockScroll: false, restoreFocus: true, closeOnOutsidePointer: true },
  tooltip: { modal: false, trapFocus: false, lockScroll: false, restoreFocus: false, closeOnOutsidePointer: false },
  hovercard: { modal: false, trapFocus: false, lockScroll: false, restoreFocus: false, closeOnOutsidePointer: true },
  dialog: { modal: true, trapFocus: true, lockScroll: true, restoreFocus: true, closeOnOutsidePointer: false },
} as const satisfies Record<string, LayerPolicy>;

const TYPEAHEAD_WINDOW_MS = 600;

/** Buffers typed characters so quick typing builds one search string. */
function createTypeahead() {
  let text = '';
  let at = 0;
  const isTyping = () => text !== '' && Date.now() - at < TYPEAHEAD_WINDOW_MS;
  return {
    isTyping,
    reset() {
      text = '';
    },
    push(char: string) {
      text = isTyping() ? text + char : char;
      at = Date.now();
      return text;
    },
  };
}

const isCharacter = (event: KeyboardEvent) =>
  event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;

const bool = (value: boolean): 'true' | 'false' => (value ? 'true' : 'false');
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);
const part = (scope: string, name: string): DomPartProps => ({
  attrs: { 'data-scope': scope, 'data-part': name },
});

/** Keeps focus on the field while the pointer presses inside its list. */
const keepFocus = (event: Event) => event.preventDefault();

interface OptionState {
  id: string;
  selected: boolean;
  highlighted: boolean;
  disabled: boolean;
  onHighlight: () => void;
  onSelect: () => void;
}

function optionPart(state: OptionState): DomPartProps {
  return {
    attrs: {
      id: state.id,
      role: 'option',
      'aria-selected': bool(state.selected),
      'aria-disabled': flag(state.disabled),
      'data-scope': 'select',
      'data-part': 'option',
      'data-highlighted': flag(state.highlighted),
      'data-disabled': flag(state.disabled),
    },
    events: {
      pointermove: () => {
        if (!state.highlighted) state.onHighlight();
      },
      click: state.onSelect,
    },
  };
}

/** Tracks whether the keyboard moved the highlight; hovering must never scroll the list. */
function createHighlightTracker(listId: string) {
  let byKeyboard = true;
  return {
    set(value: boolean) {
      byKeyboard = value;
    },
    reveal(open: boolean, index: number, list: HTMLElement | null) {
      if (!open) byKeyboard = true;
      else if (byKeyboard && index >= 0 && list) {
        scrollItemIntoList(list, list.ownerDocument.getElementById(`${listId}-${index}`));
      }
    },
  };
}

export interface ListControlParts extends FieldParts {
  listbox: DomPartProps;
  getOption: (index: number) => DomPartProps;
}

/* Select */

export interface SelectView extends FieldView {
  items: readonly SelectOptionSpec[];
}

export interface SelectParts extends ListControlParts {
  trigger: DomPartProps;
}

export function createSelectControl(config: {
  id: string;
  send: (event: SelectEvent) => void;
  /** Pass this when the framework renders later than the machine changes, so quick keys are not lost. */
  getSnapshot?: () => SelectSnapshot;
}) {
  const { id, send, getSnapshot } = config;
  const listId = `${id}-list`;
  const typeahead = createTypeahead();
  const highlight = createHighlightTracker(listId);
  let swallowSpaceUp = false;

  const onKeyDown = (event: KeyboardEvent, snapshot: SelectSnapshot) => {
    if (isImeComposing(event)) return;
    const { key } = event;
    swallowSpaceUp = false;
    if (key.length > 1) typeahead.reset();

    if (key === 'Escape') {
      // The list can be open but not rendered yet. Closing it here keeps Escape from
      // reaching the dialog around it.
      if (!snapshot.open) return;
      event.preventDefault();
      send({ type: 'CLOSE' });
    } else if (key === 'ArrowDown' || key === 'ArrowUp') {
      event.preventDefault();
      highlight.set(true);
      if (!snapshot.open) send({ type: 'OPEN' });
      else send({ type: 'NAVIGATE', direction: key === 'ArrowDown' ? 'next' : 'prev' });
    } else if (snapshot.open && (key === 'Home' || key === 'End')) {
      event.preventDefault();
      highlight.set(true);
      send({ type: 'NAVIGATE', direction: key === 'Home' ? 'first' : 'last' });
    } else if (snapshot.open && (key === 'Enter' || (key === ' ' && !typeahead.isTyping()))) {
      event.preventDefault();
      swallowSpaceUp = key === ' ';
      if (snapshot.highlightedValue !== null) {
        send({ type: 'SELECT', value: snapshot.highlightedValue });
      }
    } else if (key === 'Tab') {
      if (snapshot.open) send({ type: 'CLOSE' });
    } else if (isCharacter(event) && (key !== ' ' || typeahead.isTyping())) {
      event.preventDefault();
      swallowSpaceUp = key === ' ';
      highlight.set(true);
      if (!snapshot.open) send({ type: 'OPEN' });
      send({ type: 'TYPEAHEAD', char: typeahead.push(key) });
    }
  };

  const highlightedIndex = (snapshot: SelectSnapshot, items: readonly SelectOptionSpec[]) =>
    items.findIndex((item) => item.value === snapshot.highlightedValue);

  return {
    listId,
    /** Call after rendering. Keeps the highlighted option in view. */
    reveal(snapshot: SelectSnapshot, items: readonly SelectOptionSpec[], list: HTMLElement | null) {
      highlight.reveal(snapshot.open, highlightedIndex(snapshot, items), list);
    },
    connect(snapshot: SelectSnapshot, view: SelectView): SelectParts {
      const field = connectField(id, view);
      const active = highlightedIndex(snapshot, view.items);
      return {
        ...field,
        label: {
          attrs: field.label.attrs,
          events: {
            // Clicking a label would click the button and open the list. Focus it instead.
            click: (event: MouseEvent) => {
              event.preventDefault();
              (event.currentTarget as HTMLElement).ownerDocument.getElementById(id)?.focus();
            },
          },
        },
        trigger: {
          attrs: {
            ...field.control,
            type: 'button',
            role: 'combobox',
            disabled: snapshot.disabled,
            'aria-haspopup': 'listbox',
            'aria-expanded': bool(snapshot.open),
            'aria-controls': snapshot.present ? listId : undefined,
            'aria-activedescendant': snapshot.open && active >= 0 ? `${listId}-${active}` : undefined,
            'data-scope': 'select',
            'data-part': 'trigger',
            'data-state': snapshot.open ? 'open' : 'closed',
            'data-invalid': flag(view.invalid || view.hasError),
            'data-placeholder': snapshot.selectedOption ? undefined : '',
          },
          events: {
            click: (event: MouseEvent) => {
              // Safari does not focus a clicked button, and the list is driven by keys pressed here.
              (event.currentTarget as HTMLElement).focus();
              send({ type: 'TOGGLE' });
            },
            keydown: (event: KeyboardEvent) => onKeyDown(event, getSnapshot?.() ?? snapshot),
            keyup: (event: KeyboardEvent) => {
              if (event.key === ' ' && swallowSpaceUp) event.preventDefault();
            },
          },
        },
        listbox: {
          attrs: {
            id: listId,
            role: 'listbox',
            'aria-label': view.ariaLabel,
            'aria-labelledby': field.control['aria-labelledby'],
            'data-scope': 'select',
            'data-part': 'listbox',
            'data-floating': '',
          },
          events: { mousedown: keepFocus },
        },
        getOption(index) {
          const item = view.items[index]!;
          return optionPart({
            id: `${listId}-${index}`,
            selected: item.value === snapshot.value,
            highlighted: index === active,
            disabled: Boolean(item.disabled),
            onHighlight: () => {
              highlight.set(false);
              send({ type: 'HIGHLIGHT', value: item.value });
            },
            onSelect: () => send({ type: 'SELECT', value: item.value }),
          });
        },
      };
    },
  };
}

/* Combobox */

export interface ComboboxView extends FieldView {
  placeholder?: string;
  clearLabel: string;
  toggleLabel: string;
}

export interface ComboboxParts extends ListControlParts {
  field: DomPartProps;
  input: DomPartProps;
  clearTrigger: DomPartProps;
  toggleTrigger: DomPartProps;
  /** Positioned panel around the listbox and the empty message. */
  panel: DomPartProps;
  empty: DomPartProps;
}

export function createComboboxControl(config: {
  id: string;
  send: (event: ComboboxEvent) => void;
  getInput: () => HTMLInputElement | null;
  /** See `createSelectControl`. */
  getSnapshot?: () => ComboboxSnapshot;
}) {
  const { id, send, getInput, getSnapshot } = config;
  const listId = `${id}-list`;
  const highlight = createHighlightTracker(listId);

  const onKeyDown = (event: KeyboardEvent, snapshot: ComboboxSnapshot) => {
    if (isImeComposing(event)) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      highlight.set(true);
      if (!snapshot.open) send({ type: 'OPEN' });
      else send({ type: 'NAVIGATE', direction: event.key === 'ArrowDown' ? 'next' : 'prev' });
    } else if (event.key === 'Enter' && snapshot.open) {
      event.preventDefault();
      if (snapshot.highlightedValue !== null) send({ type: 'SELECT' });
    } else if (event.key === 'Escape' && snapshot.open) {
      event.preventDefault();
      send({ type: 'CLOSE' });
    } else if (event.key === 'Tab' && snapshot.open) {
      send({ type: 'CLOSE' });
    }
  };

  const highlightedIndex = (snapshot: ComboboxSnapshot) =>
    snapshot.filteredItems.findIndex((item) => item.value === snapshot.highlightedValue);

  return {
    listId,
    /** Call after rendering. Keeps the highlighted option in view. */
    reveal(snapshot: ComboboxSnapshot, panel: HTMLElement | null) {
      highlight.reveal(snapshot.open, highlightedIndex(snapshot), panel);
    },
    connect(snapshot: ComboboxSnapshot, view: ComboboxView): ComboboxParts {
      const parts = connectField(id, view);
      const active = highlightedIndex(snapshot);
      const iconButton = (label: string, onClick: () => void): DomPartProps => ({
        attrs: {
          type: 'button',
          tabindex: -1,
          disabled: snapshot.disabled,
          'aria-label': label,
          'data-scope': 'combobox',
          'data-part': 'icon-button',
        },
        events: {
          click: () => {
            onClick();
            getInput()?.focus();
          },
        },
      });
      return {
        ...parts,
        field: {
          attrs: {
            'data-scope': 'input',
            'data-part': 'field',
            'data-invalid': flag(view.invalid || view.hasError),
            'data-disabled': flag(snapshot.disabled),
          },
        },
        input: {
          attrs: {
            ...parts.control,
            // The `for` label already names a text field.
            'aria-labelledby': view.ariaLabelledBy,
            type: 'text',
            role: 'combobox',
            autocomplete: 'off',
            disabled: snapshot.disabled,
            placeholder: view.placeholder,
            value: snapshot.inputValue,
            'aria-autocomplete': 'list',
            'aria-haspopup': 'listbox',
            'aria-expanded': bool(snapshot.open),
            'aria-controls': snapshot.open ? listId : undefined,
            'aria-activedescendant': snapshot.open && active >= 0 ? `${listId}-${active}` : undefined,
            'data-scope': 'input',
            'data-part': 'control',
          },
          events: {
            click: () => send({ type: 'OPEN' }),
            input: (event: Event) => {
              highlight.set(true);
              send({ type: 'INPUT', value: (event.target as HTMLInputElement).value });
            },
            keydown: (event: KeyboardEvent) => onKeyDown(event, getSnapshot?.() ?? snapshot),
          },
        },
        clearTrigger: iconButton(view.clearLabel, () => send({ type: 'CLEAR' })),
        toggleTrigger: iconButton(view.toggleLabel, () =>
          send({ type: snapshot.open ? 'CLOSE' : 'OPEN' })
        ),
        panel: {
          attrs: { 'data-scope': 'combobox', 'data-part': 'listbox', 'data-floating': '' },
          events: { mousedown: keepFocus },
        },
        listbox: {
          attrs: {
            id: listId,
            role: 'listbox',
            'aria-label': view.ariaLabel,
            'aria-labelledby': parts.control['aria-labelledby'],
          },
        },
        empty: { attrs: { role: 'status', 'data-scope': 'combobox', 'data-part': 'empty' } },
        getOption(index) {
          const item: ComboboxOption = snapshot.filteredItems[index]!;
          return optionPart({
            id: `${listId}-${index}`,
            selected: item.value === snapshot.value,
            highlighted: index === active,
            disabled: Boolean(item.disabled),
            onHighlight: () => {
              highlight.set(false);
              send({ type: 'HIGHLIGHT', value: item.value });
            },
            onSelect: () => send({ type: 'SELECT', value: item.value }),
          });
        },
      };
    },
  };
}

/* Dropdown menu */

const MENU_DIRECTIONS: Record<string, 'next' | 'prev' | 'first' | 'last' | undefined> = {
  ArrowDown: 'next',
  ArrowUp: 'prev',
  Home: 'first',
  End: 'last',
};

export function createMenuControl(config: {
  id: string;
  send: (event: MenuEvent) => void;
  getTrigger: () => HTMLElement | null;
  /** See `createSelectControl`. */
  getSnapshot?: () => MenuSnapshot;
}) {
  const { id, send, getTrigger, getSnapshot } = config;
  const triggerId = `${id}-trigger`;
  const typeahead = createTypeahead();

  const onMenuKeyDown = (event: KeyboardEvent, snapshot: MenuSnapshot) => {
    if (isImeComposing(event)) return;
    const { key } = event;
    const direction = MENU_DIRECTIONS[key];
    if (key.length > 1) typeahead.reset();
    if (direction) {
      event.preventDefault();
      send({ type: 'NAVIGATE', direction });
    } else if (key === 'Enter' || (key === ' ' && !typeahead.isTyping())) {
      event.preventDefault();
      if (snapshot.highlightedId) send({ type: 'SELECT' });
    } else if (key === 'Tab') {
      // Hand focus back first so Tab continues from the trigger.
      getTrigger()?.focus();
      send({ type: 'CLOSE' });
    } else if (isCharacter(event)) {
      event.preventDefault();
      send({ type: 'TYPEAHEAD', char: typeahead.push(key) });
    }
  };

  return {
    triggerId,
    /** Call after rendering while open. Moves focus to the highlighted item, or to the menu itself. */
    focusHighlighted(snapshot: MenuSnapshot, menu: HTMLElement | null) {
      if (!snapshot.open || !menu) return;
      const item = snapshot.highlightedId
        ? menu.ownerDocument.getElementById(`${id}-item-${snapshot.highlightedId}`)
        : null;
      (item ?? menu).focus({ preventScroll: !item });
    },
    /** `label` names a menu that has no button to take its name from. */
    connect(snapshot: MenuSnapshot, view: { label?: string } = {}) {
      return {
        trigger: {
          attrs: {
            id: triggerId,
            'aria-haspopup': 'menu',
            'aria-expanded': bool(snapshot.open),
            'aria-controls': snapshot.present ? id : undefined,
          },
          events: {
            click: (event: MouseEvent) => {
              if (snapshot.open) send({ type: 'CLOSE' });
              // A keyboard click reports `detail` 0 and moves straight to the first item.
              else send({ type: 'OPEN', focusFirst: event.detail === 0 });
            },
            keydown: (event: KeyboardEvent) => {
              if (isImeComposing(event)) return;
              if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
              event.preventDefault();
              send({ type: 'OPEN' });
              if (event.key === 'ArrowUp') send({ type: 'NAVIGATE', direction: 'last' });
            },
          },
        } satisfies DomPartProps,
        content: {
          attrs: {
            id,
            role: 'menu',
            tabindex: -1,
            'aria-label': view.label,
            'aria-labelledby': view.label ? undefined : getTrigger()?.id || triggerId,
            'data-scope': 'menu',
            'data-part': 'content',
            'data-floating': '',
          },
          events: {
            keydown: (event: KeyboardEvent) => onMenuKeyDown(event, getSnapshot?.() ?? snapshot),
          },
        } satisfies DomPartProps,
        separator: { attrs: { ...part('menu', 'separator').attrs, role: 'separator' } },
        label: { attrs: { ...part('menu', 'label').attrs, role: 'presentation' } },
        getItem(item: MenuItemSpec): DomPartProps {
          return {
            attrs: {
              id: `${id}-item-${item.id}`,
              role: 'menuitem',
              tabindex: -1,
              'aria-disabled': flag(item.disabled),
              'data-scope': 'menu',
              'data-part': 'item',
              'data-highlighted': flag(snapshot.highlightedId === item.id),
              'data-disabled': flag(item.disabled),
              'data-destructive': flag(item.destructive),
            },
            events: {
              pointermove: () => {
                if (snapshot.highlightedId !== item.id) send({ type: 'HIGHLIGHT', id: item.id });
              },
              click: () => send({ type: 'SELECT', id: item.id }),
            },
          };
        },
      };
    },
  };
}

/* Popover */

export function connectPopover(
  snapshot: PopoverSnapshot,
  send: (event: PopoverEvent) => void,
  view: { id: string; triggerId?: string; ariaLabel?: string; ariaLabelledBy?: string }
): { trigger: DomPartProps; content: DomPartProps } {
  const triggerId = view.triggerId || `${view.id}-trigger`;
  return {
    trigger: {
      attrs: {
        id: triggerId,
        'aria-haspopup': 'dialog',
        'aria-expanded': bool(snapshot.open),
        'aria-controls': snapshot.present ? view.id : undefined,
      },
      events: { click: () => send({ type: 'TOGGLE' }) },
    },
    content: {
      attrs: {
        id: view.id,
        role: 'dialog',
        tabindex: -1,
        'aria-label': view.ariaLabel,
        'aria-labelledby': view.ariaLabel ? undefined : view.ariaLabelledBy ?? triggerId,
        'data-scope': 'popover',
        'data-part': 'content',
        'data-floating': '',
      },
    },
  };
}

/* Tooltip */

export function isKeyboardFocus(element: Element): boolean {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true;
  }
}

export function connectTooltip(
  snapshot: TooltipSnapshot,
  send: (event: TooltipEvent) => void,
  view: { id: string }
): { trigger: DomPartProps; content: DomPartProps } {
  const leave = () => send({ type: 'POINTER_LEAVE' });
  return {
    trigger: {
      attrs: { 'aria-describedby': snapshot.open ? view.id : undefined },
      events: {
        pointerenter: (event: PointerEvent) => {
          if (event.pointerType !== 'touch') send({ type: 'POINTER_ENTER' });
        },
        pointerleave: leave,
        pointerdown: () => send({ type: 'ESCAPE' }),
        focus: (event: FocusEvent) => {
          if (isKeyboardFocus(event.currentTarget as Element)) send({ type: 'FOCUS' });
        },
        blur: () => send({ type: 'BLUR' }),
      },
    },
    content: {
      attrs: {
        id: view.id,
        role: 'tooltip',
        'data-scope': 'tooltip',
        'data-part': 'content',
        'data-floating': '',
      },
      // Staying open under the pointer lets people read and zoom in on it.
      events: { pointerenter: () => send({ type: 'POINTER_ENTER' }), pointerleave: leave },
    },
  };
}

/* Dialog */

/** Tells a press on the backdrop from one that only ends there or that closed a popup above it. */
export function createBackdropPress(id: string, onPress: () => void): CanonicalEvents {
  let beganOnBackdrop: boolean | null = null;
  return {
    pointerdown: (event: PointerEvent) => {
      beganOnBackdrop = event.target === event.currentTarget;
    },
    click: (event: MouseEvent) => {
      const began = beganOnBackdrop;
      beganOnBackdrop = null;
      if (event.target !== event.currentTarget || began === false) return;
      const pressedLayer = getOverlayManager().getPointerDownLayerId();
      if (pressedLayer !== null && pressedLayer !== id) return;
      onPress();
    },
  };
}

/**
 * Call after rendering a dialog. Reports the end of its opening or closing animation. Without an
 * animation, as with reduced motion, that is right away.
 */
export function finishDialogPhase(
  content: HTMLElement | null,
  snapshot: DialogSnapshot,
  send: (event: DialogEvent) => void
): void {
  const { phase, transitionId } = snapshot;
  if (!content || (phase !== 'entering' && phase !== 'exiting')) return;
  const running = [content, content.parentElement].flatMap((el) => el?.getAnimations?.() ?? []);
  void Promise.allSettled(running.map((animation) => animation.finished)).then(() =>
    send({ type: phase === 'entering' ? 'ENTER_COMPLETE' : 'EXIT_COMPLETE', transitionId })
  );
}

/** The edge of the screen a sheet is attached to. */
export type SheetSide = 'start' | 'end' | 'top' | 'bottom';

export interface DialogView {
  /** `alertdialog` for a question that has to be answered. */
  role?: 'dialog' | 'alertdialog';
  side?: SheetSide;
  hasTitle?: boolean;
  hasDescription?: boolean;
  ariaLabelledBy?: string;
  ariaDescribedBy?: string;
  closeLabel: string;
}

export function createDialogControl(config: { id: string; send: (event: DialogEvent) => void }) {
  const { id, send } = config;
  const backdropPress = createBackdropPress(id, () => send({ type: 'REQUEST_CLOSE', reason: 'backdrop' }));
  // Starts noting presses now, so the first dialog already knows which button opened it.
  getOverlayManager();

  return {
    connect(snapshot: DialogSnapshot, view: DialogView) {
      const titleId = view.hasTitle ? `${id}-title` : undefined;
      const descriptionId = view.hasDescription ? `${id}-description` : undefined;
      const base = connectDialog(snapshot, send, { titleId, descriptionId });
      return {
        ...base,
        trigger: {
          attrs: { 'aria-haspopup': 'dialog', 'aria-expanded': bool(snapshot.open) },
          events: { click: () => send({ type: 'OPEN' }) },
        } satisfies DomPartProps,
        backdrop: {
          attrs: base.backdrop.attrs,
          events: backdropPress,
        } satisfies DomPartProps,
        content: {
          attrs: {
            ...base.content.attrs,
            id,
            role: view.role ?? 'dialog',
            'aria-labelledby': view.ariaLabelledBy ?? titleId,
            'aria-describedby': view.ariaDescribedBy ?? descriptionId,
            'data-side': view.side,
          },
        } satisfies DomPartProps,
        closeTrigger: {
          attrs: { ...base.closeTrigger.attrs, 'aria-label': view.closeLabel },
          events: base.closeTrigger.events,
        } satisfies DomPartProps,
        footer: part('dialog', 'footer'),
      };
    },
  };
}
