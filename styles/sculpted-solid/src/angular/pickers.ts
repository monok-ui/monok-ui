import { booleanAttribute, Component, computed, EventEmitter, forwardRef, inject, Input, numberAttribute, Output, PLATFORM_ID, signal, ViewChild, type AfterViewInit, type ElementRef } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import {
  createDatePickerMachine,
  createFileUploadMachine,
  createPinInputMachine,
  createToggleGroupMachine,
  type DatePickerEvent,
  type DatePickerProps,
  type DatePickerSnapshot,
  type FileUploadEvent,
  type FileUploadProps,
  type FileUploadSnapshot,
  type FloatingAlign,
  type FloatingSide,
  type PinInputEvent,
  type PinInputProps,
  type PinInputSnapshot,
  type RejectedFile,
  type ToggleGroupEvent,
  type ToggleGroupProps,
  type ToggleGroupSnapshot,
} from '@monok-ui/core';
import {
  connectDatePicker,
  connectFileUpload,
  connectPinField,
  connectToggleGroup,
  createFileStore,
  findFocusedDay,
  followFocusedDay,
  formatFileSize,
  getToday,
  getWeekStart,
  writeFiles,
  type PopupOptions,
} from '@monok-ui/dom';
import { MONOK_I18N } from './theme.js';
import {
  AfterRenderDirective,
  Icon,
  PartDirective,
  PopupDirective,
  PortalDirective,
} from './directives.js';
import { MachineComponent } from '@monok-ui/adapters/angular';
import { FieldComponent } from './host.js';

@Component({
  selector: 'mk-solid-pin-input',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => PinInput), multi: true },
  ],
  host: { '[attr.required]': 'null' },
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    @if (label) {
      <label [mkSolidPart]="parts().label">{{ label }}</label>
    }
    <div [mkSolidPart]="parts().field">
      <input
        #field
        [mkSolidPart]="parts().input"
        (input)="keepControlled()"
        (focus)="focused.set(true)"
        (blur)="focused.set(false); onTouched()"
      />
      @for (cell of snapshot().cells; track $index) {
        <span [mkSolidPart]="parts().getCell($index)">{{ cell && mask ? '•' : cell }}</span>
      }
    </div>
    @if (error) {
      <span [mkSolidPart]="parts().error">{{ error }}</span>
    }
    @if (description) {
      <span [mkSolidPart]="parts().description">{{ description }}</span>
    }
  `,
})
export class PinInput
  extends FieldComponent<PinInputSnapshot, PinInputEvent, PinInputProps, string>
  implements ControlValueAccessor, AfterViewInit
{
  /** Number of characters. */
  @Input({ transform: numberAttribute }) length = 6;
  /** Characters. Use with `[(value)]`, or bind the component with Angular forms. */
  @Input() value?: string;
  /** Initial characters when nothing is bound. */
  @Input() defaultValue?: string;
  /** Accepts digits only, and opens the number keyboard on phones. */
  @Input({ transform: booleanAttribute }) numericOnly = true;
  /** Hides the characters. */
  @Input({ transform: booleanAttribute }) mask = false;
  /** Error text below the field. Also marks the field invalid. */
  @Input() error?: string;
  /** Marks the field invalid without an error message. */
  @Input({ transform: booleanAttribute }) invalid = false;
  /** Blocks the field and leaves it out of form submission. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Keeps the characters visible but fixed. */
  @Input({ transform: booleanAttribute }) readOnly = false;
  /**
   * Makes the browser block form submission while the field is empty. With Angular forms, the `<form>` needs
   * `ngNativeValidate` for that.
   */
  @Input({ transform: booleanAttribute }) required = false;
  /** Fires with all characters so far each time the user changes them. */
  @Output() readonly valueChange = new EventEmitter<string>();
  /** Once all characters are filled in. */
  @Output() readonly complete = new EventEmitter<string>();

  @ViewChild('field', { static: true }) private field?: ElementRef<HTMLInputElement>;
  protected readonly focused = signal(false);

  protected readonly parts = computed(() =>
    connectPinField(
      this.controlId,
      this.snapshot(),
      this.send,
      {
        ...this.fieldView(),
        hasError: Boolean(this.error),
        invalid: this.invalid,
        required: this.required,
        name: this.name,
        numericOnly: this.numericOnly,
        mask: this.mask,
      },
      this.focused()
    )
  );

  /** The real input element. */
  get element(): HTMLInputElement {
    return this.field!.nativeElement;
  }

  protected override createMachine = createPinInputMachine;

  protected override readProps(): PinInputProps {
    return {
      length: this.length,
      value: this.value,
      defaultValue: this.defaultValue,
      numericOnly: this.numericOnly,
      disabled: this.disabled,
      readOnly: this.readOnly,
      onValueChange: (next) => {
        this.onModelChange(next);
        this.valueChange.emit(next);
      },
      onComplete: (next) => this.complete.emit(next),
    };
  }

  protected override onRendered(): void {
    this.applyRoot(this.parts().root);
  }

  /** Shows what the machine kept, because it drops characters that do not fit. */
  protected keepControlled(): void {
    setTimeout(() => {
      const { value } = this.bridge.snapshot();
      if (this.element.value !== value) this.element.value = value;
    });
  }

  ngAfterViewInit(): void {
    this.watchReset(() => {
      if (this.value === undefined) this.send({ type: 'SYNC_EXTERNAL', value: this.defaultValue ?? '' });
      this.element.value = this.bridge.snapshot().value;
    });
  }

  writeValue(value: string | null): void {
    this.send({ type: 'SYNC_EXTERNAL', value: value ?? '' });
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.refresh();
  }
}

export interface ToggleOption {
  /** Identifies the button. */
  value: string;
  /** Text of the button. */
  label: string;
  /** Name for screen readers, when the text alone does not say enough. */
  ariaLabel?: string;
  /** Shows the button, but it cannot be pressed. */
  disabled?: boolean;
}

@Component({
  selector: 'mk-solid-toggle-group',
  standalone: true,
  imports: [PartDirective],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ToggleGroup), multi: true },
  ],
  template: `
    <div [mkSolidPart]="parts().root" (focusout)="onTouched()">
      @for (item of items; track item.value) {
        <button [mkSolidPart]="parts().getItem({ value: item.value, disabled: item.disabled, label: item.ariaLabel })">{{ item.label }}</button>
      }
    </div>
  `,
})
export class ToggleGroup
  extends MachineComponent<ToggleGroupSnapshot, ToggleGroupEvent, ToggleGroupProps>
  implements ControlValueAccessor
{
  /** Buttons in order. */
  @Input({ required: true }) items: ToggleOption[] = [];
  /** Pressed values. Use with `[(value)]`, or bind the component with Angular forms. */
  @Input() value?: string[];
  /** Initially pressed values when nothing is bound. */
  @Input() defaultValue?: string[];
  /** Lets several buttons stay pressed. */
  @Input({ transform: booleanAttribute }) multiple = false;
  /** Keeps at least one button pressed. */
  @Input({ transform: booleanAttribute }) required = false;
  /** Blocks every button. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Name of the group for screen readers. */
  @Input() label?: string;
  /** Fires with all pressed values when the user presses a button. */
  @Output() readonly valueChange = new EventEmitter<string[]>();

  private onModelChange: (value: string[]) => void = () => {};
  protected onTouched: () => void = () => {};

  protected readonly parts = computed(() => connectToggleGroup(this.snapshot(), this.send, { label: this.label }));

  protected override createMachine = createToggleGroupMachine;

  protected override readProps(): ToggleGroupProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      multiple: this.multiple,
      required: this.required,
      disabled: this.disabled,
      onValueChange: (next) => {
        this.onModelChange(next);
        this.valueChange.emit(next);
      },
    };
  }

  writeValue(value: string[] | null): void {
    this.send({ type: 'SYNC_EXTERNAL', value: value ?? [] });
  }

  registerOnChange(fn: (value: string[]) => void): void {
    this.onModelChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.refresh();
  }
}

@Component({
  selector: 'mk-solid-date-picker',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective, PopupDirective, PortalDirective],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => DatePicker), multi: true },
  ],
  host: { '[attr.placeholder]': 'null', '[attr.required]': 'null' },
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    @if (label) {
      <label [mkSolidPart]="parts().label">{{ label }}</label>
    }
    <button #trigger [mkSolidPart]="parts().trigger" (blur)="onTouched()">
      <span [id]="controlId + '-value'" data-scope="date-picker" data-part="value" class="mk-solid-date-picker-value">{{ parts().triggerText }}</span>
      <mk-solid-icon name="calendar" />
    </button>
    @if (parts().hiddenInput; as hidden) {
      <input [mkSolidPart]="hidden" />
    }
    @if (error) {
      <span [mkSolidPart]="parts().error">{{ error }}</span>
    }
    @if (description) {
      <span [mkSolidPart]="parts().description">{{ description }}</span>
    }
    @if (snapshot().open) {
      <div #panel mkSolidPortal [mkSolidPart]="parts().panel" [mkSolidPopup]="popup">
        <div [mkSolidPart]="parts().header">
          <button [mkSolidPart]="parts().previous"><mk-solid-icon name="left" /></button>
          <span [mkSolidPart]="parts().title">{{ parts().titleText }}</span>
          <button [mkSolidPart]="parts().next"><mk-solid-icon name="right" /></button>
        </div>
        <table [mkSolidPart]="parts().grid">
          <thead>
            <tr>
              @for (weekday of parts().weekdays; track weekday.long) {
                <th scope="col" [attr.abbr]="weekday.long">{{ weekday.short }}</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (week of snapshot().weeks; track $index) {
              <tr>
                @for (day of week; track $index) {
                  <td role="gridcell"><button [mkSolidPart]="parts().getDay(day)">{{ day.day }}</button></td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
})
export class DatePicker
  extends FieldComponent<DatePickerSnapshot, DatePickerEvent, DatePickerProps, string | null>
  implements ControlValueAccessor, AfterViewInit
{
  /** Day as `YYYY-MM-DD`, or `null` when empty. Use with `[(value)]`, or bind the component with Angular forms. */
  @Input() value?: string | null;
  /** Initial day when nothing is bound. */
  @Input() defaultValue?: string | null;
  /** First day that can be chosen, as `YYYY-MM-DD`. */
  @Input() min?: string;
  /** Last day that can be chosen, as `YYYY-MM-DD`. */
  @Input() max?: string;
  /** Returns true for a day that cannot be chosen. */
  @Input() isDateDisabled?: (date: string) => boolean;
  /** First day of the week. 0 is Sunday. Follows the language when left out. */
  @Input() weekStart?: number;
  /** Text while no day is chosen. */
  @Input() placeholder?: string;
  /** Error text below the field. Also marks the field invalid. */
  @Input() error?: string;
  /** Marks the field invalid without an error message. */
  @Input({ transform: booleanAttribute }) invalid = false;
  /** Blocks the field and leaves it out of form submission. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Keeps the day visible but fixed. */
  @Input({ transform: booleanAttribute }) readOnly = false;
  /** Tells screen readers that a day is needed. The browser cannot check it. */
  @Input({ transform: booleanAttribute }) required = false;
  /** Preferred side of the calendar. Flips when there is no room. */
  @Input() side: FloatingSide = 'bottom';
  /** Alignment along the field. */
  @Input() align: FloatingAlign = 'start';
  /** Fires with the day the user chose, as `YYYY-MM-DD`. */
  @Output() readonly valueChange = new EventEmitter<string | null>();
  /** Fires when the calendar opens or closes. */
  @Output() readonly openChange = new EventEmitter<boolean>();

  @ViewChild('trigger', { static: true }) private trigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('panel') private panel?: ElementRef<HTMLElement>;
  private readonly i18n = inject(MONOK_I18N);
  // The server has another time zone and does not know the week of the reader's region.
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  private get firstDay(): number {
    return this.weekStart ?? (this.browser ? getWeekStart(this.i18n().locale) : 0);
  }

  protected readonly parts = computed(() => {
    const { locale, messages } = this.i18n();
    return connectDatePicker(this.controlId, this.snapshot(), this.send, {
      ...this.fieldView(),
      hasError: Boolean(this.error),
      invalid: this.invalid,
      required: this.required,
      name: this.name,
      locale,
      weekStart: this.firstDay,
      placeholder: this.placeholder ?? messages.chooseDate,
      previousLabel: messages.previousMonth,
      nextLabel: messages.nextMonth,
    });
  });

  protected readonly popup = (): PopupOptions => ({
    id: `${this.controlId}-panel`,
    kind: 'popover',
    open: this.bridge.snapshot().open,
    anchor: this.trigger?.nativeElement,
    placement: { side: this.side, align: this.align, sideOffset: 6 },
    initialFocus: (panel) => findFocusedDay(panel, this.bridge.snapshot().focused),
    onRequestClose: () => this.send({ type: 'CLOSE' }),
  });

  /** The button that opens the calendar. */
  get element(): HTMLButtonElement {
    return this.trigger!.nativeElement;
  }

  protected override createMachine = createDatePickerMachine;

  protected override readProps(): DatePickerProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      min: this.min,
      max: this.max,
      isDateDisabled: this.isDateDisabled,
      weekStart: this.firstDay,
      today: this.browser ? getToday() : undefined,
      disabled: this.disabled,
      readOnly: this.readOnly,
      onValueChange: (next) => {
        this.onModelChange(next);
        this.valueChange.emit(next);
      },
      onOpenChange: (open) => this.openChange.emit(open),
    };
  }

  protected override onRendered(): void {
    this.applyRoot(this.parts().root);
    followFocusedDay(this.panel?.nativeElement ?? null, this.bridge.snapshot().focused);
  }

  ngAfterViewInit(): void {
    this.watchReset(() => {
      if (this.value === undefined) this.send({ type: 'SYNC_EXTERNAL', value: this.defaultValue ?? null });
    });
  }

  writeValue(value: string | null): void {
    this.send({ type: 'SYNC_EXTERNAL', value });
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.refresh();
  }
}

const REASONS = { type: 'fileWrongType', size: 'fileTooLarge', count: 'tooManyFiles' } as const;

@Component({
  selector: 'mk-solid-file-upload',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective],
  host: { '[attr.required]': 'null', '[attr.accept]': 'null' },
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    @if (label) {
      <label [mkSolidPart]="parts().label">{{ label }}</label>
    }
    <label [mkSolidPart]="parts().dropzone">
      <input #field [mkSolidPart]="parts().input" (blur)="onTouched()" />
      <mk-solid-icon name="upload" />
      <span><strong>{{ text().chooseFiles }}</strong> {{ text().dropFiles }}</span>
    </label>
    @if (files().length > 0) {
      <ul [mkSolidPart]="parts().list">
        @for (file of files(); track file.id) {
          <li data-scope="file-upload" data-part="item" class="mk-solid-file-upload-item">
            <span data-scope="file-upload" data-part="name" class="mk-solid-file-upload-name">{{ file.name }}</span>
            <span data-scope="file-upload" data-part="size" class="mk-solid-file-upload-size">{{ size(file.size) }}</span>
            <button [mkSolidPart]="parts().getRemove(file)"><mk-solid-icon name="close" /></button>
          </li>
        }
      </ul>
    }
    @if (message(); as message) {
      <span [mkSolidPart]="parts().error">{{ message }}</span>
    }
    @if (description) {
      <span [mkSolidPart]="parts().description">{{ description }}</span>
    }
  `,
})
export class FileUpload
  extends FieldComponent<FileUploadSnapshot, FileUploadEvent, FileUploadProps, File[]>
  implements AfterViewInit
{
  /** Accepted types, such as `.pdf` or `image/*`. */
  @Input() accept?: string[];
  /** Largest size of one file, in bytes. */
  @Input() maxSize?: number;
  /** How many files can be chosen. */
  @Input({ transform: numberAttribute }) maxFiles = 1;
  /** Error text below the field. Files that were turned away are reported there on their own. */
  @Input() error?: string;
  /** Marks the field invalid without an error message. */
  @Input({ transform: booleanAttribute }) invalid = false;
  /** Blocks choosing, dropping and removing files, and leaves the field out of form submission. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /**
   * Makes the browser block form submission until a file is chosen. With Angular forms, the `<form>` needs
   * `ngNativeValidate` for that.
   */
  @Input({ transform: booleanAttribute }) required = false;
  /** All chosen files, after every change. */
  @Output() readonly filesChange = new EventEmitter<File[]>();
  /** Files that were turned away, and why. */
  @Output() readonly reject = new EventEmitter<RejectedFile[]>();

  @ViewChild('field', { static: true }) private field?: ElementRef<HTMLInputElement>;
  private readonly i18n = inject(MONOK_I18N);
  private readonly store = createFileStore();
  private readonly rejected = signal<RejectedFile[]>([]);
  private written: unknown[] = [];

  protected readonly text = computed(() => this.i18n().messages);
  protected readonly files = computed(() => this.snapshot().files);
  protected readonly size = (bytes: number) => formatFileSize(bytes, this.i18n().locale);
  protected readonly message = computed(() => {
    this.inputs();
    const first = this.rejected()[0];
    return this.error || (first ? this.i18n().t(REASONS[first.reason], { label: first.name }) : undefined);
  });

  protected readonly parts = computed(() =>
    connectFileUpload(this.controlId, this.snapshot(), this.send, this.store, {
      ...this.fieldView(),
      hasError: Boolean(this.message()),
      invalid: this.invalid,
      required: this.required,
      name: this.name,
      accept: this.accept,
      multiple: this.maxFiles > 1,
      removeLabel: (file) => this.i18n().t('removeItem', { label: file }),
    })
  );

  /** The real file input. */
  get element(): HTMLInputElement {
    return this.field!.nativeElement;
  }

  protected override createMachine = createFileUploadMachine;

  protected override readProps(): FileUploadProps {
    return {
      accept: this.accept,
      maxSizeBytes: this.maxSize,
      maxFiles: this.maxFiles,
      disabled: this.disabled,
      onFilesChange: (files) => {
        this.rejected.set([]);
        const chosen = this.store.get(files);
        this.onModelChange(chosen);
        this.filesChange.emit(chosen);
      },
      onReject: (files) => {
        this.rejected.set(files);
        this.reject.emit(files);
      },
    };
  }

  protected override onRendered(): void {
    this.applyRoot(this.parts().root);
    const now = [this.files(), this.rejected()];
    if (now.every((entry, index) => entry === this.written[index])) return;
    this.written = now;
    this.store.keep(this.files());
    writeFiles(this.element, this.store.get(this.files()));
  }

  ngAfterViewInit(): void {
    this.watchReset(() => {
      this.rejected.set([]);
      this.send({ type: 'CLEAR' });
    });
  }
}
