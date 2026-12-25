import type {
  AsyncActionEvent,
  AsyncActionSnapshot,
  ButtonBehaviorEvent,
  ButtonBehaviorSnapshot,
  DialogEvent,
  DialogSnapshot,
  SwitchEvent,
  SwitchSnapshot,
  TabsEvent,
  TabsSnapshot,
} from '@monok-ui/core';
import type { DomPartProps } from './normalize.js';
import { getOverlayManager } from './overlay-manager.js';

export function connectButtonBehavior(
  snapshot: ButtonBehaviorSnapshot,
  send: (event: ButtonBehaviorEvent) => void
): { root: DomPartProps; label: DomPartProps } {
  return {
    root: {
      attrs: {
        type: 'button',
        disabled: !snapshot.interactive,
        'aria-busy': snapshot.busy ? 'true' : undefined,
        'aria-disabled': snapshot.disabled ? 'true' : undefined,
        'data-scope': 'button',
        'data-part': 'root',
        'data-state': snapshot.busy ? 'pending' : 'idle',
        'data-pressed': snapshot.pressed ? 'true' : 'false',
        'data-disabled': snapshot.disabled ? 'true' : undefined,
      },
      events: {
        pointerdown: () => send({ type: 'PRESS_START' }),
        pointerup: () => send({ type: 'PRESS_END' }),
        pointerleave: () => send({ type: 'PRESS_END' }),
        click: () => send({ type: 'PRESS' }),
      },
    },
    label: {
      attrs: {
        'data-scope': 'button',
        'data-part': 'label',
      },
    },
  };
}

export function connectAsyncButton(
  snapshot: AsyncActionSnapshot,
  send: (event: AsyncActionEvent) => void
): { root: DomPartProps; label: DomPartProps } {
  return {
    root: {
      attrs: {
        type: 'button',
        disabled: !snapshot.interactive,
        'aria-busy': snapshot.pending ? 'true' : undefined,
        'aria-disabled': snapshot.disabled ? 'true' : undefined,
        'data-scope': 'button',
        'data-part': 'root',
        'data-state': snapshot.status,
        'data-pressed': snapshot.pressed ? 'true' : 'false',
        'data-disabled': snapshot.disabled ? 'true' : undefined,
      },
      events: {
        pointerdown: () => send({ type: 'PRESS_START' }),
        pointerup: () => send({ type: 'PRESS_END' }),
        pointerleave: () => send({ type: 'PRESS_END' }),
        click: () => send({ type: 'TRIGGER' }),
      },
    },
    label: {
      attrs: {
        'data-scope': 'button',
        'data-part': 'label',
      },
    },
  };
}

export function connectSwitch(
  snapshot: SwitchSnapshot,
  send: (event: SwitchEvent) => void,
  options?: { labelId?: string; name?: string; value?: string }
): {
  root: DomPartProps;
  track: DomPartProps;
  thumb: DomPartProps;
  label: DomPartProps;
  hiddenInput?: DomPartProps;
} {
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault();
      send({ type: 'TOGGLE' });
    }
  };

  return {
    root: {
      attrs: {
        'data-scope': 'switch',
        'data-part': 'root',
        'data-state': snapshot.state,
        'data-disabled': snapshot.disabled ? 'true' : undefined,
      },
    },
    track: {
      attrs: {
        type: 'button',
        role: 'switch',
        'aria-checked': snapshot.checked ? 'true' : 'false',
        'aria-disabled': snapshot.disabled ? 'true' : undefined,
        'aria-readonly': snapshot.readOnly ? 'true' : undefined,
        'aria-labelledby': options?.labelId,
        disabled: snapshot.disabled,
        'data-scope': 'switch',
        'data-part': 'track',
        'data-state': snapshot.state,
        'data-pressed': snapshot.pressed ? 'true' : 'false',
        'data-focus': snapshot.focused ? 'true' : undefined,
      },
      events: {
        pointerdown: () => send({ type: 'PRESS_START' }),
        pointerup: () => send({ type: 'PRESS_END' }),
        pointerleave: () => send({ type: 'PRESS_END' }),
        focus: () => send({ type: 'FOCUS' }),
        blur: () => send({ type: 'BLUR' }),
        click: () => send({ type: 'TOGGLE' }),
        keydown: onKeyDown,
      },
    },
    thumb: {
      attrs: {
        'aria-hidden': 'true',
        'data-scope': 'switch',
        'data-part': 'thumb',
        'data-state': snapshot.state,
      },
    },
    label: {
      attrs: {
        id: options?.labelId,
        'data-scope': 'switch',
        'data-part': 'label',
      },
      events: {
        click: () => send({ type: 'TOGGLE' }),
      },
    },
    hiddenInput: options?.name
      ? {
          attrs: {
            type: 'checkbox',
            name: options.name,
            value: options.value ?? 'on',
            checked: snapshot.checked,
            disabled: snapshot.disabled,
            'aria-hidden': 'true',
            tabindex: -1,
            'data-scope': 'switch',
            'data-part': 'hidden-input',
          },
        }
      : undefined,
  };
}

export function connectDialog(
  snapshot: DialogSnapshot,
  send: (event: DialogEvent) => void,
  ids?: { titleId?: string; descriptionId?: string }
): {
  backdrop: DomPartProps;
  content: DomPartProps;
  title: DomPartProps;
  description: DomPartProps;
  closeTrigger: DomPartProps;
} {
  return {
    backdrop: {
      attrs: {
        'data-scope': 'dialog',
        'data-part': 'backdrop',
        'data-state': snapshot.state,
        'data-phase': snapshot.phase,
        'data-presentation': snapshot.presentation,
      },
      events: {
        click: (event: MouseEvent) => {
          if (event.target === event.currentTarget) {
            send({ type: 'REQUEST_CLOSE', reason: 'backdrop' });
          }
        },
      },
    },
    content: {
      attrs: {
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': ids?.titleId,
        'aria-describedby': ids?.descriptionId,
        tabindex: -1,
        'data-scope': 'dialog',
        'data-part': 'content',
        'data-state': snapshot.state,
        'data-phase': snapshot.phase,
        'data-presentation': snapshot.presentation,
      },
    },
    title: {
      attrs: {
        id: ids?.titleId,
        'data-scope': 'dialog',
        'data-part': 'title',
      },
    },
    description: {
      attrs: {
        id: ids?.descriptionId,
        'data-scope': 'dialog',
        'data-part': 'description',
      },
    },
    closeTrigger: {
      attrs: {
        type: 'button',
        'aria-label': 'Close dialog',
        'data-scope': 'dialog',
        'data-part': 'close-trigger',
      },
      events: {
        click: () => send({ type: 'REQUEST_CLOSE', reason: 'close-trigger' }),
      },
    },
  };
}

export function connectTabs(
  snapshot: TabsSnapshot,
  send: (event: TabsEvent) => void,
  baseId: string
): {
  root: DomPartProps;
  list: DomPartProps;
  getTriggerProps: (item: { value: string; disabled?: boolean }) => DomPartProps;
  getPanelProps: (value: string) => DomPartProps;
} {
  const isVertical = snapshot.orientation === 'vertical';

  return {
    root: {
      attrs: {
        'data-scope': 'tabs',
        'data-part': 'root',
        'data-orientation': snapshot.orientation,
      },
    },
    list: {
      attrs: {
        role: 'tablist',
        'aria-orientation': snapshot.orientation,
        'data-scope': 'tabs',
        'data-part': 'list',
        'data-orientation': snapshot.orientation,
      },
    },
    getTriggerProps(item) {
      const selected = snapshot.value === item.value;
      const tabId = `${baseId}-tab-${item.value}`;
      const panelId = `${baseId}-panel-${item.value}`;
      return {
        attrs: {
          id: tabId,
          type: 'button',
          role: 'tab',
          'aria-selected': selected ? 'true' : 'false',
          'aria-controls': panelId,
          'aria-disabled': item.disabled ? 'true' : undefined,
          disabled: item.disabled,
          tabindex: selected ? 0 : -1,
          'data-scope': 'tabs',
          'data-part': 'trigger',
          'data-state': selected ? 'active' : 'inactive',
          'data-value': item.value,
          'data-disabled': item.disabled ? 'true' : undefined,
        },
        events: {
          click: () => send({ type: 'SELECT', value: item.value }),
          focus: () => send({ type: 'FOCUS', value: item.value }),
          blur: () => send({ type: 'BLUR' }),
          keydown: (event: KeyboardEvent) => {
            if (event.key === (isVertical ? 'ArrowDown' : 'ArrowRight')) {
              event.preventDefault();
              send({ type: 'NAVIGATE', direction: 'next' });
            } else if (event.key === (isVertical ? 'ArrowUp' : 'ArrowLeft')) {
              event.preventDefault();
              send({ type: 'NAVIGATE', direction: 'prev' });
            } else if (event.key === 'Home') {
              event.preventDefault();
              send({ type: 'NAVIGATE', direction: 'first' });
            } else if (event.key === 'End') {
              event.preventDefault();
              send({ type: 'NAVIGATE', direction: 'last' });
            } else if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              send({ type: 'SELECT', value: item.value });
            }
          },
        },
      };
    },
    getPanelProps(value) {
      const selected = snapshot.value === value;
      const tabId = `${baseId}-tab-${value}`;
      const panelId = `${baseId}-panel-${value}`;
      return {
        attrs: {
          id: panelId,
          role: 'tabpanel',
          'aria-labelledby': tabId,
          hidden: !selected,
          tabindex: 0,
          'data-scope': 'tabs',
          'data-part': 'panel',
          'data-state': selected ? 'active' : 'inactive',
          'data-value': value,
        },
      };
    },
  };
}

let autoLayerSeq = 0;

/**
 * Convenience wrapper registering a Dialog/Sheet with the per-document shared `OverlayManager`.
 * Handles nested Escape top-layer routing, ref-counted scroll lock, focus trap, and `inert`.
 */
export function bindDialogDocumentEffects(options: {
  id?: string;
  open: boolean;
  contentEl?: HTMLElement | null;
  closeOnEscape?: boolean;
  lockScroll?: boolean;
  trapFocus?: boolean;
  modal?: boolean;
  document?: Document;
  onEscape: () => void;
}): () => void {
  if (!options.open) return () => {};
  const manager = getOverlayManager(options.document);
  const id = options.id ?? `mk-overlay-${++autoLayerSeq}`;
  return manager.register({
    id,
    contentEl: options.contentEl,
    closeOnEscape: options.closeOnEscape,
    lockScroll: options.lockScroll,
    trapFocus: options.trapFocus,
    modal: options.modal,
    onRequestClose: (reason) => {
      if (reason === 'escape') options.onEscape();
    },
  });
}
