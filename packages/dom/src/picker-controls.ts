/** Browser behavior of code fields, toggle groups, date pickers and file fields, written once for every web framework. */
import type {
  DatePickerDay,
  DatePickerEvent,
  DatePickerMove,
  DatePickerSnapshot,
  FileUploadEvent,
  FileUploadSnapshot,
  FileDescriptor,
  PinInputEvent,
  PinInputSnapshot,
  ToggleGroupEvent,
  ToggleGroupSnapshot,
} from '@monok-ui/core';
import { connectField, type FieldParts, type FieldView } from './field.js';
import { isImeComposing, type DomPartProps } from './normalize.js';

const part = (scope: string, name: string, attrs: DomPartProps['attrs'] = {}): DomPartProps => ({
  attrs: { ...attrs, 'data-scope': scope, 'data-part': name },
});
const flag = (value: unknown): 'true' | undefined => (value ? 'true' : undefined);
const isRtl = (element: Element): boolean => getComputedStyle(element).direction === 'rtl';

/* PinInput */

export interface PinInputView extends FieldView {
  name?: string;
  numericOnly?: boolean;
  /** Hides the characters. */
  mask?: boolean;
}

export interface PinInputParts extends FieldParts {
  root: DomPartProps;
  field: DomPartProps;
  /**
   * One real input over all cells. Autofill from a text message, pasting, selection and screen
   * readers then work like in any other field.
   */
  input: DomPartProps;
  getCell: (index: number) => DomPartProps;
}

export function connectPinField(
  id: string,
  snapshot: PinInputSnapshot,
  send: (event: PinInputEvent) => void,
  view: PinInputView,
  focused: boolean
): PinInputParts {
  const field = connectField(id, view);
  return {
    ...field,
    root: part('pin-input', 'root', { 'data-disabled': flag(snapshot.disabled) }),
    field: part('pin-input', 'field', { 'data-invalid': flag(view.invalid || view.hasError) }),
    input: {
      attrs: {
        ...field.control,
        type: view.mask ? 'password' : 'text',
        name: view.name,
        value: snapshot.value,
        inputmode: view.numericOnly ? 'numeric' : 'text',
        autocomplete: 'one-time-code',
        autocapitalize: 'none',
        spellcheck: 'false',
        // No `maxlength`: the browser would cut a pasted "123 456" before the space is removed.
        // `minlength` lets it block a form while characters are missing.
        minlength: snapshot.length,
        disabled: snapshot.disabled,
        readonly: snapshot.readOnly,
        required: Boolean(view.required),
        'data-scope': 'pin-input',
        'data-part': 'control',
      },
      events: {
        input: (event: Event) => {
          const { value } = event.target as HTMLInputElement;
          send(value === '' ? { type: 'CLEAR' } : { type: 'PASTE', text: value });
        },
        // Typing always continues at the end, wherever the user pressed.
        focus: (event: Event) => {
          const input = event.target as HTMLInputElement;
          input.setSelectionRange(input.value.length, input.value.length);
        },
      },
    },
    getCell: (index) =>
      part('pin-input', 'cell', {
        'aria-hidden': 'true',
        'data-filled': flag(snapshot.cells[index]),
        'data-active': flag(focused && index === Math.min(snapshot.value.length, snapshot.length - 1)),
      }),
  };
}

/* ToggleGroup */

export interface ToggleGroupView {
  label?: string;
  labelledBy?: string;
}

export function connectToggleGroup(
  snapshot: ToggleGroupSnapshot,
  send: (event: ToggleGroupEvent) => void,
  view: ToggleGroupView
): { root: DomPartProps; getItem: (item: { value: string; disabled?: boolean; label?: string }) => DomPartProps } {
  return {
    root: {
      ...part('toggle-group', 'root', {
        role: 'group',
        'aria-label': view.label,
        'aria-labelledby': view.labelledBy,
        'data-disabled': flag(snapshot.disabled),
      }),
      events: {
        // Tab reaches every button, and the arrow keys are a shortcut on top of that.
        keydown: (event: KeyboardEvent) => {
          const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
          if (!step || event.ctrlKey || event.metaKey || event.altKey) return;
          const root = event.currentTarget as HTMLElement;
          const buttons = [...root.querySelectorAll<HTMLButtonElement>('button:enabled')];
          const index = buttons.indexOf(event.target as HTMLButtonElement);
          if (index < 0) return;
          event.preventDefault();
          buttons[(index + (isRtl(root) ? -step : step) + buttons.length) % buttons.length]!.focus();
        },
      },
    },
    getItem: (item) => {
      const pressed = snapshot.value.includes(item.value);
      return {
        attrs: {
          type: 'button',
          'aria-pressed': pressed ? 'true' : 'false',
          'aria-label': item.label,
          disabled: snapshot.disabled || Boolean(item.disabled),
          'data-scope': 'toggle-group',
          'data-part': 'item',
          'data-state': pressed ? 'on' : 'off',
        },
        events: { click: () => send({ type: 'TOGGLE', value: item.value }) },
      };
    },
  };
}

/* DatePicker */

export interface DatePickerView extends FieldView {
  name?: string;
  /** Language of the month, weekday and day names. */
  locale: string;
  weekStart: number;
  placeholder: string;
  previousLabel: string;
  nextLabel: string;
}

export interface DatePickerParts extends FieldParts {
  root: DomPartProps;
  trigger: DomPartProps;
  /** Text inside the button: the chosen day, or the placeholder. */
  triggerText: string;
  panel: DomPartProps;
  header: DomPartProps;
  title: DomPartProps;
  titleText: string;
  previous: DomPartProps;
  next: DomPartProps;
  grid: DomPartProps;
  weekdays: Array<{ short: string; long: string }>;
  getDay: (day: DatePickerDay) => DomPartProps;
  /** ISO day for form submission. */
  hiddenInput?: DomPartProps;
}

const DAY_KEYS: Record<string, DatePickerMove> = {
  ArrowRight: 'next-day',
  ArrowLeft: 'previous-day',
  ArrowDown: 'next-week',
  ArrowUp: 'previous-week',
  Home: 'week-start',
  End: 'week-end',
  PageDown: 'next-month',
  PageUp: 'previous-month',
};

const formatters = new Map<string, Intl.DateTimeFormat>();
/** Days have no time zone, so they are formatted in the one they were built in. */
function format(date: string, locale: string, options: Intl.DateTimeFormatOptions): string {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' });
    formatters.set(key, formatter);
  }
  return formatter.format(new Date(`${date}T00:00:00Z`));
}

/** Today on this device as `YYYY-MM-DD`. */
export function getToday(now: Date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** First day of the week in a language, where the browser knows it. 0 is Sunday. */
export function getWeekStart(locale: string): number {
  try {
    const info = new Intl.Locale(locale) as Intl.Locale & {
      getWeekInfo?: () => { firstDay: number };
      weekInfo?: { firstDay: number };
    };
    return (info.getWeekInfo?.() ?? info.weekInfo)!.firstDay % 7;
  } catch {
    return /^(en-(US|CA)|he|ja|ko|pt-BR|zh-TW)\b/i.test(locale) ? 0 : /^(ar|fa)\b/i.test(locale) ? 6 : 1;
  }
}

export function connectDatePicker(
  id: string,
  snapshot: DatePickerSnapshot,
  send: (event: DatePickerEvent) => void,
  view: DatePickerView
): DatePickerParts {
  const field = connectField(id, view);
  const panelId = `${id}-panel`;
  const { locale } = view;
  const step = (name: string, label: string, to: DatePickerMove, enabled: boolean): DomPartProps => ({
    attrs: {
      type: 'button',
      'aria-label': label,
      'aria-disabled': enabled ? undefined : 'true',
      'data-scope': 'date-picker',
      'data-part': name,
    },
    // Stays focusable at the last month, so that keyboard users do not lose their place.
    events: { click: () => enabled && send({ type: 'MOVE', to }) },
  });
  const valueText = snapshot.value ? format(snapshot.value, locale, { dateStyle: 'medium' }) : '';
  return {
    ...field,
    label: {
      attrs: field.label.attrs,
      events: {
        // Clicking a label would click the button and open the calendar. Focus it instead.
        click: (event: MouseEvent) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement).ownerDocument.getElementById(id)?.focus();
        },
      },
    },
    root: part('date-picker', 'root', { 'data-disabled': flag(snapshot.disabled) }),
    trigger: {
      attrs: {
        ...field.control,
        // The name has to hold the label and the chosen day.
        'aria-labelledby': view.ariaLabel
          ? undefined
          : [field.control['aria-labelledby'], `${id}-value`].filter(Boolean).join(' '),
        'aria-label': view.ariaLabel ? [view.ariaLabel, valueText].filter(Boolean).join(', ') : undefined,
        type: 'button',
        'aria-haspopup': 'dialog',
        'aria-expanded': snapshot.open ? 'true' : 'false',
        'aria-controls': snapshot.open ? panelId : undefined,
        disabled: snapshot.disabled,
        'data-scope': 'date-picker',
        'data-part': 'trigger',
        'data-placeholder': snapshot.value ? undefined : '',
        'data-invalid': flag(view.invalid || view.hasError),
      },
      events: {
        click: () => send({ type: 'TOGGLE' }),
        keydown: (event: KeyboardEvent) => {
          if (event.key !== 'ArrowDown' || isImeComposing(event)) return;
          event.preventDefault();
          send({ type: 'OPEN' });
        },
      },
    },
    triggerText: valueText || view.placeholder,
    panel: part('date-picker', 'panel', {
      id: panelId,
      role: 'dialog',
      'aria-labelledby': `${id}-month`,
      'data-floating': '',
    }),
    header: part('date-picker', 'header'),
    title: part('date-picker', 'title', { id: `${id}-month`, 'aria-live': 'polite' }),
    titleText: format(snapshot.weeks[1]![0]!.date, locale, { month: 'long', year: 'numeric' }),
    previous: step('previous', view.previousLabel, 'previous-month', snapshot.canGoBack),
    next: step('next', view.nextLabel, 'next-month', snapshot.canGoForward),
    grid: {
      ...part('date-picker', 'grid', { role: 'grid', 'aria-labelledby': `${id}-month` }),
      events: {
        keydown: (event: KeyboardEvent) => {
          if (event.ctrlKey || event.metaKey || event.altKey) return;
          let move = DAY_KEYS[event.key];
          if (!move) return;
          event.preventDefault();
          if (/^Arrow(Left|Right)$/.test(event.key) && isRtl(event.currentTarget as Element)) {
            move = move === 'next-day' ? 'previous-day' : 'next-day';
          }
          if (event.shiftKey && move === 'next-month') move = 'next-year';
          if (event.shiftKey && move === 'previous-month') move = 'previous-year';
          send({ type: 'MOVE', to: move });
        },
      },
    },
    weekdays: snapshot.weeks[0]!.map(({ date }) => ({
      short: format(date, locale, { weekday: 'narrow' }),
      long: format(date, locale, { weekday: 'long' }),
    })),
    getDay: (day) => ({
      attrs: {
        type: 'button',
        // One day takes part in the tab order, and the arrow keys move from there.
        tabindex: day.date === snapshot.focused ? 0 : -1,
        'aria-label': format(day.date, locale, { dateStyle: 'full' }),
        'aria-pressed': day.selected ? 'true' : 'false',
        'aria-current': day.today ? 'date' : undefined,
        'aria-disabled': flag(day.disabled),
        'data-date': day.date,
        'data-scope': 'date-picker',
        'data-part': 'day',
        'data-outside': flag(day.outside),
        'data-selected': flag(day.selected),
        'data-today': flag(day.today),
      },
      events: { click: () => send({ type: 'SELECT', date: day.date }) },
    }),
    hiddenInput: view.name
      ? { attrs: { type: 'hidden', name: view.name, value: snapshot.value ?? '', disabled: snapshot.disabled } }
      : undefined,
  };
}

/** The day the keyboard is on. It takes focus when the calendar opens and after every move. */
export function findFocusedDay(panel: HTMLElement | null, date: string): HTMLElement | null {
  return panel?.querySelector<HTMLElement>(`[data-date="${date}"]`) ?? null;
}

/** Call after rendering. Moves focus along with the keyboard, but never takes it from the month buttons. */
export function followFocusedDay(panel: HTMLElement | null, date: string): void {
  const active = panel?.ownerDocument.activeElement;
  if (!(active instanceof HTMLElement) || !panel!.contains(active) || !active.dataset.date) return;
  if (active.dataset.date !== date) findFocusedDay(panel, date)?.focus();
}

/* FileUpload */

export interface FileUploadView extends FieldView {
  name?: string;
  accept?: string[];
  multiple?: boolean;
  removeLabel: (name: string) => string;
}

export interface FileUploadParts extends FieldParts {
  root: DomPartProps;
  /** A `<label>` around the hidden input, so a press anywhere opens the file dialog. */
  dropzone: DomPartProps;
  input: DomPartProps;
  list: DomPartProps;
  getRemove: (file: FileDescriptor) => DomPartProps;
}

let fileCount = 0;

/** Holds the real files, because the machine only knows their names, sizes and types. */
export function createFileStore() {
  const files = new Map<string, File>();
  return {
    describe(list: Iterable<File>): FileDescriptor[] {
      return [...list].map((file) => {
        // The same file chosen twice counts once.
        for (const [id, known] of files) {
          if (known.name === file.name && known.size === file.size && known.lastModified === file.lastModified) {
            return { id, name: file.name, size: file.size, type: file.type };
          }
        }
        const id = `file-${(fileCount += 1)}`;
        files.set(id, file);
        return { id, name: file.name, size: file.size, type: file.type };
      });
    },
    get: (descriptors: readonly FileDescriptor[]): File[] =>
      descriptors.map(({ id }) => files.get(id)).filter((file): file is File => file !== undefined),
    /** Forgets files that were removed or rejected. */
    keep(descriptors: readonly FileDescriptor[]): void {
      const kept = new Set(descriptors.map(({ id }) => id));
      for (const id of files.keys()) if (!kept.has(id)) files.delete(id);
    },
  };
}

export type FileStore = ReturnType<typeof createFileStore>;

/** Puts the kept files into the real input, so that a form submits exactly what the list shows. */
export function writeFiles(input: HTMLInputElement | null, files: readonly File[]): void {
  if (!input || typeof DataTransfer === 'undefined') return;
  const transfer = new DataTransfer();
  for (const file of files) transfer.items.add(file);
  input.files = transfer.files;
}

export function connectFileUpload(
  id: string,
  snapshot: FileUploadSnapshot,
  send: (event: FileUploadEvent) => void,
  store: FileStore,
  view: FileUploadView
): FileUploadParts {
  const field = connectField(id, view);
  const add = (list: FileList | null | undefined) => {
    if (list && list.length > 0) send({ type: 'ADD_FILES', files: store.describe(list) });
  };
  const hasFiles = (event: DragEvent) => Boolean(event.dataTransfer?.types.includes('Files'));
  return {
    ...field,
    root: part('file-upload', 'root', { 'data-disabled': flag(snapshot.disabled) }),
    dropzone: {
      attrs: {
        for: id,
        'data-scope': 'file-upload',
        'data-part': 'dropzone',
        'data-dragging': flag(snapshot.dragging),
        'data-invalid': flag(view.invalid || view.hasError),
        'data-disabled': flag(snapshot.disabled || !snapshot.canAddMore),
      },
      events: {
        dragenter: (event: DragEvent) => {
          if (!hasFiles(event)) return;
          event.preventDefault();
          send({ type: 'DRAG_ENTER' });
        },
        // Without this the browser opens the dropped file in place of the page.
        dragover: (event: DragEvent) => hasFiles(event) && event.preventDefault(),
        dragleave: (event: DragEvent) => {
          const zone = event.currentTarget as HTMLElement;
          if (!zone.contains(event.relatedTarget as Node | null)) send({ type: 'DRAG_LEAVE' });
        },
        drop: (event: DragEvent) => {
          if (!hasFiles(event)) return;
          event.preventDefault();
          send({ type: 'DRAG_LEAVE' });
          add(event.dataTransfer?.files);
        },
      },
    },
    input: {
      attrs: {
        ...field.control,
        type: 'file',
        name: view.name,
        accept: view.accept?.join(','),
        multiple: Boolean(view.multiple),
        disabled: snapshot.disabled || (Boolean(view.multiple) && !snapshot.canAddMore),
        required: Boolean(view.required) && snapshot.files.length === 0,
        'data-scope': 'file-upload',
        'data-part': 'control',
      },
      events: { change: (event: Event) => add((event.target as HTMLInputElement).files) },
    },
    list: part('file-upload', 'list'),
    getRemove: (file) => ({
      attrs: {
        type: 'button',
        'aria-label': view.removeLabel(file.name),
        disabled: snapshot.disabled,
        'data-scope': 'file-upload',
        'data-part': 'remove',
      },
      events: { click: () => send({ type: 'REMOVE_FILE', id: file.id }) },
    }),
  };
}

/** Size such as "1.4 MB" in the reader's language. */
export function formatFileSize(bytes: number, locale: string): string {
  const units = ['byte', 'kilobyte', 'megabyte', 'gigabyte'] as const;
  const index = Math.min(units.length - 1, bytes < 1000 ? 0 : Math.floor(Math.log10(bytes) / 3));
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit: units[index],
    unitDisplay: index === 0 ? 'long' : 'short',
    maximumFractionDigits: index === 0 ? 0 : 1,
  }).format(bytes / 1000 ** index);
}
