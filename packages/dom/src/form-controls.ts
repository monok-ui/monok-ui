/** Browser behavior of buttons, fields, toggles and tabs, written once for every web framework. */
import type {
  AsyncActionEvent,
  AsyncActionSnapshot,
  CheckboxEvent,
  CheckboxSnapshot,
  InputEvent as InputMachineEvent,
  InputSnapshot,
  SwitchEvent,
  SwitchSnapshot,
  TabsEvent,
  TabsSnapshot,
} from '@monok-ui/core';
import {
  connectAsyncButton,
  connectCheckbox,
  connectInput,
  connectSwitch,
  connectTabs,
} from './connectors.js';
import { connectField, setNativeInputValue, type FieldParts, type FieldView } from './field.js';
import { isImeComposing, type DomPartProps } from './normalize.js';

/* Button */

export interface ActionButtonView {
  type?: 'button' | 'submit' | 'reset';
  hasLoadingLabel?: boolean;
  hasDoneLabel?: boolean;
}

export interface ActionButtonParts {
  /** Has no click handler: adapters run the caller's handler first, then send `TRIGGER`. */
  root: DomPartProps;
  label: DomPartProps;
  spinner: DomPartProps;
  content: 'default' | 'loading' | 'done';
}

export function connectActionButton(
  snapshot: AsyncActionSnapshot,
  send: (event: AsyncActionEvent) => void,
  view: ActionButtonView
): ActionButtonParts {
  const base = connectAsyncButton(snapshot, send);
  const { click: _click, ...events } = base.root.events ?? {};
  const completed = snapshot.status === 'completed';
  return {
    root: {
      attrs: {
        ...base.root.attrs,
        type: view.type ?? 'button',
        // A loading button stays focusable so keyboard users do not lose their place.
        disabled: snapshot.disabled,
        'aria-disabled': snapshot.pending || snapshot.disabled ? 'true' : undefined,
        'data-state': completed && !view.hasDoneLabel ? 'idle' : snapshot.status,
      },
      events,
    },
    label: {
      attrs: {
        ...base.label.attrs,
        'data-concealed': snapshot.pending && !view.hasLoadingLabel ? '' : undefined,
      },
    },
    spinner: {
      attrs: {
        'aria-hidden': 'true',
        'data-scope': 'button',
        'data-part': 'spinner',
        'data-inline': view.hasLoadingLabel ? '' : undefined,
      },
    },
    content:
      snapshot.pending && view.hasLoadingLabel
        ? 'loading'
        : completed && view.hasDoneLabel
          ? 'done'
          : 'default',
  };
}

/** Reports an error nobody handled, so a failing action is never silent. */
export function reportUnhandledError(error: unknown): void {
  if (typeof reportError === 'function') reportError(error);
  else console.error(error);
}

/* Input */

export interface InputView extends FieldView {
  name?: string;
  type?: string;
  placeholder?: string;
}

export interface InputParts extends FieldParts {
  root: DomPartProps;
  field: DomPartProps;
  input: DomPartProps;
  clearTrigger: DomPartProps;
}

export function createInputControl(config: {
  id: string;
  send: (event: InputMachineEvent) => void;
  getInput: () => HTMLInputElement | null;
  onClear?: () => void;
}) {
  const { id, send, getInput, onClear } = config;
  const clear = () => {
    const input = getInput();
    if (!input) return;
    setNativeInputValue(input, '');
    onClear?.();
    input.focus();
  };

  return {
    connect(snapshot: InputSnapshot, view: InputView): InputParts {
      const base = connectInput(snapshot, send, {
        id,
        labelId: `${id}-label`,
        name: view.name,
        type: view.type,
        placeholder: view.placeholder,
      });
      const field = connectField(id, view);
      return {
        ...field,
        root: base.root,
        label: base.label,
        field: base.field,
        input: {
          attrs: {
            ...base.input.attrs,
            'aria-label': view.ariaLabel,
            'aria-labelledby': view.ariaLabelledBy,
            'aria-describedby': field.control['aria-describedby'],
          },
          events: {
            ...base.input.events,
            keydown: (event: KeyboardEvent) => {
              if (isImeComposing(event) || event.key !== 'Escape' || !snapshot.showClear) return;
              event.preventDefault();
              clear();
            },
          },
        },
        clearTrigger: {
          attrs: { type: 'button', 'data-scope': 'input', 'data-part': 'clear-trigger' },
          events: { click: clear },
        },
      };
    },
  };
}

/* Checkbox and Switch */

export interface ToggleView extends FieldView {
  name?: string;
  value?: string;
}

export interface ToggleParts extends FieldParts {
  root: DomPartProps;
  /** The focusable button. */
  toggle: DomPartProps;
  /** Check mark or thumb inside the button. */
  indicator: DomPartProps;
  /** Wrapper around label and description. */
  text: DomPartProps;
  /** Real checkbox for form submission and validation. Render it before the button. */
  nativeInput?: DomPartProps;
}

function connectToggle(
  scope: 'checkbox' | 'switch',
  id: string,
  base: { root: DomPartProps; toggle: DomPartProps; indicator: DomPartProps },
  state: { checked: boolean; disabled: boolean },
  toggle: () => void,
  view: ToggleView
): ToggleParts {
  const field = connectField(id, view);
  const { keydown: _keydown, ...events } = base.toggle.events ?? {};
  return {
    ...field,
    root: base.root,
    indicator: base.indicator,
    text: { attrs: { 'data-scope': 'field', 'data-part': 'text' } },
    label: { attrs: { ...field.label.attrs, 'data-scope': scope } },
    toggle: {
      attrs: { ...base.toggle.attrs, ...field.control },
      events: {
        ...events,
        // Space toggles through the native click. Enter belongs to the form, not to a checkbox.
        ...(scope === 'checkbox'
          ? {
              keydown: (event: KeyboardEvent) => {
                if (event.key === 'Enter' && !isImeComposing(event)) event.preventDefault();
              },
            }
          : null),
      },
    },
    nativeInput: view.name
      ? {
          attrs: {
            type: 'checkbox',
            name: view.name,
            value: view.value ?? 'on',
            checked: state.checked,
            disabled: state.disabled,
            required: Boolean(view.required),
            tabindex: -1,
            'aria-hidden': 'true',
            'aria-labelledby': field.control['aria-labelledby'],
            'data-scope': 'field',
            'data-part': 'native-input',
          },
          events: { change: toggle },
        }
      : undefined,
  };
}

export function connectCheckboxField(
  id: string,
  snapshot: CheckboxSnapshot,
  send: (event: CheckboxEvent) => void,
  view: ToggleView
): ToggleParts {
  const { root, control, indicator } = connectCheckbox(snapshot, send);
  const state = { checked: snapshot.checked === true, disabled: snapshot.disabled };
  return connectToggle(
    'checkbox',
    id,
    { root, toggle: control, indicator },
    state,
    () => send({ type: 'TOGGLE' }),
    view
  );
}

export function connectSwitchField(
  id: string,
  snapshot: SwitchSnapshot,
  send: (event: SwitchEvent) => void,
  view: ToggleView
): ToggleParts {
  const { root, track, thumb } = connectSwitch(snapshot, send);
  return connectToggle(
    'switch',
    id,
    { root, toggle: track, indicator: thumb },
    snapshot,
    () => send({ type: 'TOGGLE' }),
    view
  );
}

/* Tabs */

const NAVIGATION_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']);

export function createTabsControl(config: {
  id: string;
  send: (event: TabsEvent) => void;
  getSnapshot: () => TabsSnapshot;
}) {
  const { id, send, getSnapshot } = config;
  return {
    connect(snapshot: TabsSnapshot, view: { label?: string } = {}) {
      const base = connectTabs(snapshot, send, id);
      return {
        ...base,
        list: { attrs: { ...base.list.attrs, 'aria-label': view.label } } satisfies DomPartProps,
        getTriggerProps(item: { value: string; disabled?: boolean }): DomPartProps {
          const trigger = base.getTriggerProps(item);
          return {
            attrs: trigger.attrs,
            events: {
              ...trigger.events,
              keydown: (event: KeyboardEvent) => {
                trigger.events?.keydown?.(event);
                const { focusedValue } = getSnapshot();
                if (!NAVIGATION_KEYS.has(event.key) || focusedValue === null) return;
                // Move focus right away, so the next key already lands on the new tab.
                const { ownerDocument } = event.currentTarget as HTMLElement;
                ownerDocument.getElementById(`${id}-tab-${focusedValue}`)?.focus();
              },
            },
          };
        },
      };
    },
  };
}
