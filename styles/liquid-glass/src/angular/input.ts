import { booleanAttribute, Component, computed, EventEmitter, forwardRef, Input as NgInput, numberAttribute, Output, ViewChild, type AfterViewInit, type ElementRef } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { createInputMachine, type InputEvent as InputMachineEvent, type InputProps, type InputSnapshot } from '@monok-ui/core';
import { createInputControl } from '@monok-ui/dom';
import { injectMessages } from './theme.js';
import { AfterRenderDirective, PartDirective } from './directives.js';
import { FieldComponent } from './host.js';

/**
 * @slot mkStart - Content before the text, such as an icon: `<span mkStart>`.
 * @slot mkEnd - Content after the text, such as a unit: `<span mkEnd>`.
 */
@Component({
  selector: 'mk-glass-input',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Input), multi: true },
  ],
  host: { '[attr.type]': 'null', '[attr.placeholder]': 'null', '[attr.required]': 'null' },
  template: `
    <ng-container [mkGlassAfterRender]="afterRender" />
    @if (label) {
      <label [mkGlassPart]="parts().label">{{ label }}</label>
    }
    <div [mkGlassPart]="parts().field">
      <ng-content select="[mkStart]" />
      <input
        #field
        [mkGlassPart]="parts().input"
        [attr.value]="defaultValue"
        [attr.maxlength]="maxLength"
        [attr.autocomplete]="autocomplete"
        [attr.inputmode]="inputMode"
        (input)="keepControlled()"
        (blur)="onBlur($event)"
      />
      @if (snapshot().showClear) {
        <button [mkGlassPart]="parts().clearTrigger">{{ clearLabel ?? messages().clear }}</button>
      }
      <ng-content select="[mkEnd]" />
    </div>
    @if (error) {
      <span [mkGlassPart]="parts().error">{{ error }}</span>
    }
    @if (description) {
      <span [mkGlassPart]="parts().description">{{ description }}</span>
    }
  `,
})
export class Input
  extends FieldComponent<InputSnapshot, InputMachineEvent, InputProps, string>
  implements ControlValueAccessor, AfterViewInit
{
  /** Text of the field. Use with `[(value)]`, or bind the component with Angular forms. */
  @NgInput() value?: string;
  /** Initial text when nothing is bound. */
  @NgInput() defaultValue?: string;
  /** Error text below the field. Also marks the field invalid. */
  @NgInput() error?: string;
  /** Marks the field invalid without an error message. */
  @NgInput({ transform: booleanAttribute }) invalid = false;
  /** Hint shown while the field is empty. */
  @NgInput() placeholder?: string;
  /** Type of the input element, such as `email`, `password` or `tel`. */
  @NgInput() type = 'text';
  /** Tells the browser what it may fill in, such as `email` or `current-password`. */
  @NgInput() autocomplete?: string;
  /** Keyboard that phones show, such as `numeric` or `decimal`. It does not limit what can be typed. */
  @NgInput() inputMode?: string;
  /** Blocks the field and leaves it out of form submission. */
  @NgInput({ transform: booleanAttribute }) disabled = false;
  /** Keeps the text visible but fixed. */
  @NgInput({ transform: booleanAttribute }) readOnly = false;
  /**
   * Makes the browser block form submission while the field is empty. With Angular forms, the `<form>` needs
   * `ngNativeValidate` for that.
   */
  @NgInput({ transform: booleanAttribute }) required = false;
  /** Shows a clear button once the field has text. Escape clears it too. */
  @NgInput({ transform: booleanAttribute }) clearable = false;
  /** Longest text allowed, in characters. What the user types or pastes beyond it is cut off. */
  @NgInput({ transform: numberAttribute }) maxLength?: number;
  /** Text of the clear button. */
  @NgInput() clearLabel?: string;
  /** Fires with the new text each time the user changes it, also when it is cleared. */
  @Output() readonly valueChange = new EventEmitter<string>();
  /** Fires after the clear button empties the field. */
  @Output() readonly cleared = new EventEmitter<void>();
  /** Fires when the field loses focus. */
  @Output() readonly blur = new EventEmitter<FocusEvent>();

  @ViewChild('field', { static: true }) private field?: ElementRef<HTMLInputElement>;
  protected readonly messages = injectMessages();
  private readonly control = createInputControl({
    id: this.uid,
    send: this.send,
    getInput: () => this.field?.nativeElement ?? null,
    onClear: () => this.cleared.emit(),
  });

  protected readonly parts = computed(() => {
    const parts = this.control.connect(this.snapshot(), {
      ...this.fieldView(),
      hasError: Boolean(this.error),
      name: this.name,
      type: this.type,
      placeholder: this.placeholder,
    });
    if (!this.id) return parts;
    return {
      ...parts,
      label: { attrs: { ...parts.label.attrs, for: this.id } },
      input: { ...parts.input, attrs: { ...parts.input.attrs, id: this.id } },
    };
  });

  /** The real input element. */
  get element(): HTMLInputElement {
    return this.field!.nativeElement;
  }

  protected override createMachine = createInputMachine;

  protected override readProps(): InputProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      disabled: this.disabled,
      readOnly: this.readOnly,
      required: this.required,
      invalid: this.invalid || Boolean(this.error),
      clearable: this.clearable,
      maxLength: this.maxLength,
      onValueChange: (next) => {
        this.onModelChange(next);
        this.valueChange.emit(next);
      },
    };
  }

  protected override onRendered(): void {
    this.applyRoot(this.parts().root);
  }

  ngAfterViewInit(): void {
    this.watchReset(() => {
      if (this.value === undefined) this.send({ type: 'SYNC_EXTERNAL', value: this.element.value });
    });
  }

  /** With `[value]` bound, the field shows what the parent decided, even if it kept the old text. */
  protected keepControlled(): void {
    if (this.value === undefined) return;
    setTimeout(() => {
      const { value } = this.bridge.snapshot();
      if (this.element.value !== value) this.element.value = value;
    });
  }

  protected onBlur(event: FocusEvent): void {
    this.onTouched();
    this.blur.emit(event);
  }

  writeValue(value: string | null): void {
    this.send({ type: 'SYNC_EXTERNAL', value: value ?? '' });
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.refresh();
  }

  clear(): void {
    this.send({ type: 'CLEAR' });
  }
}
