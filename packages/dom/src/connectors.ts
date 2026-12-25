import type {
  AccordionEvent,
  AccordionSnapshot,
  AsyncActionEvent,
  AsyncActionSnapshot,
  ButtonBehaviorEvent,
  ButtonBehaviorSnapshot,
  CheckboxEvent,
  CheckboxSnapshot,
  DialogEvent,
  DialogSnapshot,
  InputEvent,
  InputSnapshot,
  SwitchEvent,
  SwitchSnapshot,
  TabsEvent,
  TabsSnapshot,
} from '@monok-ui/core';
import { isImeComposing, type DomPartProps } from './normalize.js';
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

export function connectCheckbox(
  snapshot: CheckboxSnapshot,
  send: (event: CheckboxEvent) => void,
  options?: { labelId?: string; name?: string; value?: string }
): {
  root: DomPartProps;
  control: DomPartProps;
  indicator: DomPartProps;
  label: DomPartProps;
  hiddenInput?: DomPartProps;
} {
  const ariaChecked = snapshot.indeterminate
    ? 'mixed'
    : snapshot.checked
      ? 'true'
      : 'false';

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === ' ') {
      event.preventDefault();
      send({ type: 'TOGGLE' });
    }
  };

  return {
    root: {
      attrs: {
        'data-scope': 'checkbox',
        'data-part': 'root',
        'data-state': snapshot.state,
        'data-disabled': snapshot.disabled ? 'true' : undefined,
      },
    },
    control: {
      attrs: {
        type: 'button',
        role: 'checkbox',
        'aria-checked': ariaChecked,
        'aria-disabled': snapshot.disabled ? 'true' : undefined,
        'aria-readonly': snapshot.readOnly ? 'true' : undefined,
        'aria-required': snapshot.required ? 'true' : undefined,
        'aria-labelledby': options?.labelId,
        disabled: snapshot.disabled,
        'data-scope': 'checkbox',
        'data-part': 'control',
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
    indicator: {
      attrs: {
        'aria-hidden': 'true',
        'data-scope': 'checkbox',
        'data-part': 'indicator',
        'data-state': snapshot.state,
      },
    },
    label: {
      attrs: {
        id: options?.labelId,
        'data-scope': 'checkbox',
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
            checked: snapshot.checked === true,
            disabled: snapshot.disabled,
            required: snapshot.required,
            'aria-hidden': 'true',
            tabindex: -1,
            'data-scope': 'checkbox',
            'data-part': 'hidden-input',
          },
        }
      : undefined,
  };
}

export function connectInput(
  snapshot: InputSnapshot,
  send: (event: InputEvent) => void,
  options?: { id?: string; labelId?: string; descriptionId?: string; name?: string; type?: string; placeholder?: string }
): {
  root: DomPartProps;
  label: DomPartProps;
  field: DomPartProps;
  input: DomPartProps;
  clearTrigger: DomPartProps;
  description: DomPartProps;
} {
  return {
    root: {
      attrs: {
        'data-scope': 'input',
        'data-part': 'root',
        'data-focus': snapshot.focused ? 'true' : undefined,
        'data-invalid': snapshot.invalid ? 'true' : undefined,
        'data-disabled': snapshot.disabled ? 'true' : undefined,
        'data-filled': snapshot.filled ? 'true' : undefined,
      },
    },
    label: {
      attrs: {
        id: options?.labelId,
        for: options?.id,
        'data-scope': 'input',
        'data-part': 'label',
      },
    },
    field: {
      attrs: {
        'data-scope': 'input',
        'data-part': 'field',
        'data-focus': snapshot.focused ? 'true' : undefined,
        'data-invalid': snapshot.invalid ? 'true' : undefined,
        'data-disabled': snapshot.disabled ? 'true' : undefined,
      },
    },
    input: {
      attrs: {
        id: options?.id,
        type: options?.type ?? 'text',
        name: options?.name,
        value: snapshot.value,
        placeholder: options?.placeholder,
        disabled: snapshot.disabled,
        readonly: snapshot.readOnly,
        required: snapshot.required,
        'aria-invalid': snapshot.invalid ? 'true' : undefined,
        'aria-describedby': options?.descriptionId,
        'data-scope': 'input',
        'data-part': 'control',
      },
      events: {
        focus: () => send({ type: 'FOCUS' }),
        blur: () => send({ type: 'BLUR' }),
        input: (event: Event) => {
          const target = event.target as HTMLInputElement | null;
          if (target) send({ type: 'CHANGE', value: target.value });
        },
        keydown: (event: KeyboardEvent) => {
          if (isImeComposing(event)) return;
          if (event.key === 'Escape' && snapshot.showClear) {
            event.preventDefault();
            send({ type: 'CLEAR' });
          }
        },
      },
    },
    clearTrigger: {
      attrs: {
        type: 'button',
        'aria-label': 'Clear input',
        hidden: !snapshot.showClear,
        'data-scope': 'input',
        'data-part': 'clear-trigger',
      },
      events: {
        click: () => send({ type: 'CLEAR' }),
      },
    },
    description: {
      attrs: {
        id: options?.descriptionId,
        'data-scope': 'input',
        'data-part': 'description',
        'data-invalid': snapshot.invalid ? 'true' : undefined,
      },
    },
  };
}

export function connectAccordion(
  snapshot: AccordionSnapshot,
  send: (event: AccordionEvent) => void,
  baseId: string
): {
  root: DomPartProps;
  getItemProps: (value: string, disabled?: boolean) => DomPartProps;
  getTriggerProps: (item: { value: string; disabled?: boolean }) => DomPartProps;
  getContentProps: (value: string) => DomPartProps;
} {
  return {
    root: {
      attrs: {
        'data-scope': 'accordion',
        'data-part': 'root',
      },
    },
    getItemProps(value, disabled) {
      const open = snapshot.value.includes(value);
      return {
        attrs: {
          'data-scope': 'accordion',
          'data-part': 'item',
          'data-state': open ? 'open' : 'closed',
          'data-value': value,
          'data-disabled': disabled ? 'true' : undefined,
        },
      };
    },
    getTriggerProps(item) {
      const open = snapshot.value.includes(item.value);
      const triggerId = `${baseId}-acc-trigger-${item.value}`;
      const contentId = `${baseId}-acc-content-${item.value}`;
      return {
        attrs: {
          id: triggerId,
          type: 'button',
          'aria-expanded': open ? 'true' : 'false',
          'aria-controls': contentId,
          'aria-disabled': item.disabled ? 'true' : undefined,
          disabled: item.disabled,
          'data-scope': 'accordion',
          'data-part': 'trigger',
          'data-state': open ? 'open' : 'closed',
          'data-value': item.value,
        },
        events: {
          click: () => send({ type: 'TOGGLE', value: item.value }),
          focus: () => send({ type: 'FOCUS', value: item.value }),
          blur: () => send({ type: 'BLUR' }),
          keydown: (event: KeyboardEvent) => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              send({ type: 'NAVIGATE', direction: 'next' });
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              send({ type: 'NAVIGATE', direction: 'prev' });
            } else if (event.key === 'Home') {
              event.preventDefault();
              send({ type: 'NAVIGATE', direction: 'first' });
            } else if (event.key === 'End') {
              event.preventDefault();
              send({ type: 'NAVIGATE', direction: 'last' });
            }
          },
        },
      };
    },
    getContentProps(value) {
      const open = snapshot.value.includes(value);
      const triggerId = `${baseId}-acc-trigger-${value}`;
      const contentId = `${baseId}-acc-content-${value}`;
      return {
        attrs: {
          id: contentId,
          role: 'region',
          'aria-labelledby': triggerId,
          hidden: !open,
          'data-scope': 'accordion',
          'data-part': 'content',
          'data-state': open ? 'open' : 'closed',
          'data-value': value,
        },
      };
    },
  };
}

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
