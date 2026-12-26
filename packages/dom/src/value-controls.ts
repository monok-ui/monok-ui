/**
 * Browser behavior of text areas, radio groups, sliders and number fields, written once for every
 * web framework. Where the browser has a control of its own, that control does the work: it brings
 * keyboard, touch, form submission, validation and screen reader support with it.
 */
import type {
  InputEvent as InputMachineEvent,
  InputSnapshot,
  NumberFieldEvent,
  NumberFieldSnapshot,
  RadioGroupEvent,
  RadioGroupSnapshot,
  SliderEvent,
  SliderSnapshot,
} from '@monok-ui/core';
import { connectField, joinIds, type FieldParts, type FieldView } from './field.js';
import { isImeComposing, type DomPartProps } from './normalize.js';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);

/* Textarea */

export interface TextareaView extends FieldView {
  name?: string;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  /** Grows with its content. */
  autoResize?: boolean;
}

export interface TextareaParts extends FieldParts {
  root: DomPartProps;
  textarea: DomPartProps;
  /** Characters used, shown when there is a limit. */
  count: DomPartProps;
}

export function connectTextarea(
  id: string,
  snapshot: InputSnapshot,
  send: (event: InputMachineEvent) => void,
  view: TextareaView
): TextareaParts {
  const field = connectField(id, view);
  return {
    ...field,
    root: part('textarea', 'root', { 'data-disabled': flag(snapshot.disabled) }),
    textarea: {
      attrs: {
        ...field.control,
        name: view.name,
        value: snapshot.value,
        placeholder: view.placeholder,
        rows: view.rows ?? 3,
        maxlength: view.maxLength,
        disabled: snapshot.disabled,
        readonly: snapshot.readOnly,
        required: snapshot.required,
        'aria-describedby': joinIds(
          field.control['aria-describedby'],
          view.maxLength !== undefined && `${id}-count`
        ),
        'data-scope': 'textarea',
        'data-part': 'control',
        'data-auto-resize': flag(view.autoResize),
      },
      events: {
        focus: () => send({ type: 'FOCUS' }),
        blur: () => send({ type: 'BLUR' }),
        input: (event: Event) =>
          send({ type: 'CHANGE', value: (event.target as HTMLTextAreaElement).value }),
      },
    },
    // Part of the description, so it is read on focus and not after every key.
    count: part('textarea', 'count', { id: `${id}-count` }),
  };
}

/** Grows a text area with its content. CSS `field-sizing` would ignore `rows`, the least it should show. */
export function fitTextarea(element: HTMLTextAreaElement | null): void {
  if (!element) return;
  element.style.height = 'auto';
  const borders = element.offsetHeight - element.clientHeight;
  element.style.height = `${element.scrollHeight + borders}px`;
}

/**
 * Calls back when the element gets another width, which is also when late styles arrive.
 * Text wraps differently then, so a fitted height has to be measured again.
 */
export function onWidthChange(element: HTMLElement | null, callback: () => void): () => void {
  if (!element || typeof ResizeObserver === 'undefined') return () => {};
  let width = -1;
  let frame = 0;
  const observer = new ResizeObserver(() => {
    if (element.offsetWidth === width) return;
    width = element.offsetWidth;
    // Resizing the element inside the callback would make the browser report a loop.
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(callback);
  });
  observer.observe(element);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}

/* RadioGroup */

export interface RadioGroupView extends FieldView {
  name?: string;
  orientation?: 'vertical' | 'horizontal';
}

export interface RadioItemParts {
  /** A `<label>`, so a press anywhere on the row selects it. */
  root: DomPartProps;
  input: DomPartProps;
  text: DomPartProps;
  description: DomPartProps;
}

export interface RadioGroupParts extends FieldParts {
  root: DomPartProps;
  list: DomPartProps;
  getItem: (item: { value: string; disabled?: boolean; hasDescription?: boolean }) => RadioItemParts;
}

const RADIO_STEPS: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/** Arrow keys go around the group in every browser. Safari stops when the last option is disabled. */
function moveRadio(event: KeyboardEvent): void {
  const list = event.currentTarget as HTMLElement;
  let step = RADIO_STEPS[event.key];
  if (!step || event.ctrlKey || event.metaKey || event.altKey) return;
  const radios = [...list.querySelectorAll<HTMLInputElement>('input[type="radio"]:enabled')];
  const index = radios.indexOf(event.target as HTMLInputElement);
  if (index < 0) return;
  event.preventDefault();
  if (/Left|Right/.test(event.key) && getComputedStyle(list).direction === 'rtl') step = -step;
  const next = radios[(index + step + radios.length) % radios.length]!;
  next.focus();
  next.click();
}

export function connectRadioGroup(
  id: string,
  snapshot: RadioGroupSnapshot,
  send: (event: RadioGroupEvent) => void,
  view: RadioGroupView
): RadioGroupParts {
  const field = connectField(id, view);
  const { for: _for, ...label } = field.label.attrs;
  return {
    ...field,
    // The label names a group here, and `for` only works on a single control.
    label: { attrs: label },
    root: part('radio-group', 'root', { 'data-disabled': flag(snapshot.disabled) }),
    list: {
      ...part('radio-group', 'list', {
        ...field.control,
        role: 'radiogroup',
        'data-orientation': view.orientation ?? 'vertical',
      }),
      events: { keydown: moveRadio },
    },
    getItem(item) {
      const disabled = snapshot.disabled || Boolean(item.disabled);
      const inputId = `${id}-${item.value}`;
      return {
        root: part('radio-group', 'item', { for: inputId, 'data-disabled': flag(disabled) }),
        input: {
          attrs: {
            id: inputId,
            type: 'radio',
            // Radios only act as a group when they share a name. Without a name from the app they
            // point to a form that does not exist, so that the real form does not submit them.
            name: view.name ?? id,
            form: view.name ? undefined : `${id}-no-form`,
            value: item.value,
            checked: snapshot.value === item.value,
            disabled,
            required: Boolean(view.required),
            'aria-describedby': item.hasDescription ? `${inputId}-description` : undefined,
            'data-scope': 'radio-group',
            'data-part': 'control',
          },
          events: { change: () => send({ type: 'SELECT', value: item.value }) },
        },
        text: part('field', 'text'),
        description: part('field', 'description', { id: `${inputId}-description` }),
      };
    },
  };
}

/* Slider */

export interface SliderView extends FieldView {
  name?: string;
  /** What screen readers say instead of the bare number, such as "20 percent". */
  valueText?: string;
}

export interface SliderParts extends FieldParts {
  root: DomPartProps;
  header: DomPartProps;
  /**
   * Render it as a `<span>`. A form reset makes Safari replace the text inside an `<output>`, and
   * screen readers would say the value twice.
   */
  value: DomPartProps;
  input: DomPartProps;
  /** Filled part from 0 to 1. Set it on the input as `--mk-slider-ratio`. */
  ratio: number;
}

export function connectSliderField(
  id: string,
  snapshot: SliderSnapshot,
  send: (event: SliderEvent) => void,
  view: SliderView
): SliderParts {
  const field = connectField(id, view);
  const read = (event: Event) => {
    const input = event.target as HTMLInputElement;
    // The browser has no read-only sliders. This one keeps focus and moves back.
    if (snapshot.readOnly) input.value = String(snapshot.value);
    return Number(input.value);
  };
  return {
    ...field,
    root: part('slider', 'field', { 'data-disabled': flag(snapshot.disabled) }),
    header: part('slider', 'header'),
    value: part('slider', 'value', { 'aria-hidden': 'true' }),
    ratio: snapshot.ratio,
    input: {
      attrs: {
        ...field.control,
        type: 'range',
        name: view.name,
        // The browser clamps the value to the limits it already knows, so they come first.
        min: snapshot.min,
        max: snapshot.max,
        step: snapshot.step,
        value: snapshot.value,
        disabled: snapshot.disabled,
        'aria-readonly': flag(snapshot.readOnly),
        'aria-valuetext': view.valueText,
        'data-scope': 'slider',
        'data-part': 'control',
      },
      events: {
        input: (event: Event) => send({ type: 'SET', value: read(event) }),
        // Browsers send `change` once, when the thumb is released.
        change: (event: Event) => send({ type: 'SET', value: read(event), commit: true }),
      },
    },
  };
}

/* NumberInput */

export interface NumberInputView extends FieldView {
  name?: string;
  placeholder?: string;
  incrementLabel: string;
  decrementLabel: string;
}

export interface NumberInputParts extends FieldParts {
  root: DomPartProps;
  field: DomPartProps;
  input: DomPartProps;
  increment: DomPartProps;
  decrement: DomPartProps;
  /** Plain number for form submission, because the visible text follows the user's language. */
  hiddenInput?: DomPartProps;
}

const STEP_KEYS: Record<string, NumberFieldEvent> = {
  ArrowUp: { type: 'INCREMENT' },
  ArrowDown: { type: 'DECREMENT' },
  PageUp: { type: 'STEP_BY', steps: 10 },
  PageDown: { type: 'STEP_BY', steps: -10 },
  Home: { type: 'SET_MIN' },
  End: { type: 'SET_MAX' },
};

export function connectNumberInput(
  id: string,
  snapshot: NumberFieldSnapshot,
  send: (event: NumberFieldEvent) => void,
  view: NumberInputView
): NumberInputParts {
  const field = connectField(id, view);
  const button = (name: string, label: string, enabled: boolean, event: NumberFieldEvent): DomPartProps => ({
    attrs: {
      type: 'button',
      // The arrow keys do the same, so the buttons are for pointers only.
      tabindex: -1,
      'aria-label': label,
      'aria-controls': id,
      disabled: !enabled,
      'data-scope': 'number-input',
      'data-part': name,
    },
    events: {
      // Keeps focus, and with it the phone keyboard, in the field.
      mousedown: (press: Event) => press.preventDefault(),
      click: () => {
        send({ type: 'COMMIT' });
        send(event);
      },
    },
  });
  return {
    ...field,
    root: part('number-input', 'root', { 'data-disabled': flag(snapshot.disabled) }),
    field: part('number-input', 'field', {
      'data-invalid': flag(view.invalid || view.hasError),
      'data-disabled': flag(snapshot.disabled),
    }),
    input: {
      attrs: {
        ...field.control,
        type: 'text',
        role: 'spinbutton',
        inputmode: snapshot.inputMode,
        autocomplete: 'off',
        value: snapshot.inputValue,
        placeholder: view.placeholder,
        disabled: snapshot.disabled,
        readonly: snapshot.readOnly,
        required: Boolean(view.required),
        'aria-valuenow': snapshot.ariaValueNow,
        'aria-valuemin': snapshot.ariaValueMin,
        'aria-valuemax': snapshot.ariaValueMax,
        'aria-valuetext': snapshot.ariaValueText,
        'data-scope': 'number-input',
        'data-part': 'control',
      },
      events: {
        input: (event: Event) =>
          send({ type: 'SET_INPUT', raw: (event.target as HTMLInputElement).value }),
        blur: () => send({ type: 'COMMIT' }),
        keydown: (event: KeyboardEvent) => {
          if (isImeComposing(event) || event.ctrlKey || event.metaKey || event.altKey) return;
          // Enter submits the form, which must see the number that was just typed.
          if (event.key === 'Enter') return send({ type: 'COMMIT' });
          const step = STEP_KEYS[event.key];
          if (!step) return;
          // Without a limit, Home and End keep moving the text cursor.
          if (event.key === 'Home' && snapshot.min === undefined) return;
          if (event.key === 'End' && snapshot.max === undefined) return;
          event.preventDefault();
          send({ type: 'COMMIT' });
          send(step);
        },
      },
    },
    increment: button('increment', view.incrementLabel, snapshot.canIncrement, { type: 'INCREMENT' }),
    decrement: button('decrement', view.decrementLabel, snapshot.canDecrement, { type: 'DECREMENT' }),
    hiddenInput: view.name
      ? {
          attrs: {
            type: 'hidden',
            name: view.name,
            value: snapshot.value === null ? '' : String(snapshot.value),
            disabled: snapshot.disabled,
          },
        }
      : undefined,
  };
}
