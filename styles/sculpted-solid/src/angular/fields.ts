import { ApplicationRef, booleanAttribute, Component, computed, Directive, EventEmitter, forwardRef, inject, Input, numberAttribute, Output, ViewChild, type AfterViewInit, type ElementRef } from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import {
  createInputMachine,
  createNumberFieldMachine,
  createRadioGroupMachine,
  createSliderMachine,
  type InputEvent as InputMachineEvent,
  type InputProps,
  type InputSnapshot,
  type NumberFieldEvent,
  type NumberFieldProps,
  type NumberFieldSnapshot,
  type RadioGroupEvent,
  type RadioGroupProps,
  type RadioGroupSnapshot,
  type SliderEvent,
  type SliderProps,
  type SliderSnapshot,
} from '@monok-ui/core';
import {
  connectNumberInput,
  connectRadioGroup,
  connectSliderField,
  connectTextarea,
  fitTextarea,
  onWidthChange,
} from '@monok-ui/dom';
import { injectMessages } from './theme.js';
import { AfterRenderDirective, Icon, PartDirective } from './directives.js';
import { FieldComponent } from './host.js';

/** Shared by fields that wrap one real form control. */
@Directive()
abstract class ValueFieldComponent<TSnapshot, TEvent, TProps, TValue>
  extends FieldComponent<TSnapshot, TEvent, TProps, TValue>
  implements ControlValueAccessor, AfterViewInit
{
  /** Blocks the field and leaves it out of form submission. */
  @Input({ transform: booleanAttribute }) disabled = false;

  /** Goes back to the default value. */
  protected abstract reset(): void;
  /** Writes the current state into the real control, for when the browser changed it on its own. */
  protected abstract writeElement(): void;
  abstract writeValue(value: TValue | null): void;

  /** With a value bound, the control shows what the parent decided, even if it kept the old one. */
  protected keepControlled(): void {
    setTimeout(() => this.writeElement());
  }

  ngAfterViewInit(): void {
    this.watchReset(() => {
      this.reset();
      this.writeElement();
    });
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.refresh();
  }
}

@Component({
  selector: 'mk-solid-textarea',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Textarea), multi: true },
  ],
  host: { '[attr.placeholder]': 'null', '[attr.required]': 'null', '[attr.rows]': 'null' },
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    @if (label) {
      <label [mkSolidPart]="parts().label">{{ label }}</label>
    }
    <textarea #area [mkSolidPart]="parts().textarea" (input)="keepControlled()" (blur)="onTouched()"></textarea>
    @if (error) {
      <span [mkSolidPart]="parts().error">{{ error }}</span>
    }
    @if (description) {
      <span [mkSolidPart]="parts().description">{{ description }}</span>
    }
    @if (maxLength !== undefined) {
      <span [mkSolidPart]="parts().count">{{ snapshot().value.length }} / {{ maxLength }}</span>
    }
  `,
})
export class Textarea extends ValueFieldComponent<InputSnapshot, InputMachineEvent, InputProps, string> {
  /** Text of the field. Use with `[(value)]`, or bind the component with Angular forms. */
  @Input() value?: string;
  /** Initial text when nothing is bound. */
  @Input() defaultValue?: string;
  /** Error text below the field. Also marks the field invalid. */
  @Input() error?: string;
  /** Marks the field invalid without an error message. */
  @Input({ transform: booleanAttribute }) invalid = false;
  /** Hint shown while the field is empty. */
  @Input() placeholder?: string;
  /** Lines to show at least. */
  @Input({ transform: numberAttribute }) rows = 3;
  /** Grows with its content. */
  @Input({ transform: booleanAttribute }) autoResize = true;
  /** Longest text allowed. Also shows how much of it is used. */
  @Input({ transform: numberAttribute }) maxLength?: number;
  /** Keeps the text visible but fixed. */
  @Input({ transform: booleanAttribute }) readOnly = false;
  /**
   * Makes the browser block form submission while the field is empty. With Angular forms, the `<form>` needs
   * `ngNativeValidate` for that.
   */
  @Input({ transform: booleanAttribute }) required = false;
  /** Fires with the new text each time the user changes it. */
  @Output() readonly valueChange = new EventEmitter<string>();

  @ViewChild('area', { static: true }) private area?: ElementRef<HTMLTextAreaElement>;

  protected readonly parts = computed(() =>
    connectTextarea(this.controlId, this.snapshot(), this.send, {
      ...this.fieldView(),
      hasError: Boolean(this.error),
      invalid: this.invalid,
      required: this.required,
      name: this.name,
      placeholder: this.placeholder,
      rows: this.rows,
      maxLength: this.maxLength,
      autoResize: this.autoResize,
    })
  );

  /** The real text area. */
  get element(): HTMLTextAreaElement {
    return this.area!.nativeElement;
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
      maxLength: this.maxLength,
      onValueChange: (next) => {
        this.onModelChange(next);
        this.valueChange.emit(next);
      },
    };
  }

  protected override onRendered(): void {
    this.applyRoot(this.parts().root);
    this.fit();
  }

  private readonly fit = (): void => {
    if (this.autoResize) fitTextarea(this.element);
  };
  private stopWatching = () => {};

  override ngAfterViewInit(): void {
    super.ngAfterViewInit();
    this.stopWatching = onWidthChange(this.element, this.fit);
  }

  override ngOnDestroy(): void {
    this.stopWatching();
    super.ngOnDestroy();
  }

  protected override reset(): void {
    if (this.value === undefined) this.send({ type: 'SYNC_EXTERNAL', value: this.defaultValue ?? '' });
  }

  protected override writeElement(): void {
    const { value } = this.bridge.snapshot();
    if (this.element.value !== value) this.element.value = value;
  }

  writeValue(value: string | null): void {
    this.send({ type: 'SYNC_EXTERNAL', value: value ?? '' });
  }
}

export interface RadioOption {
  /** Identifies the option. */
  value: string;
  /** Text next to the radio button. */
  label: string;
  /** Second line under the label. */
  description?: string;
  /** Shows the option, but it cannot be selected. */
  disabled?: boolean;
}

@Component({
  selector: 'mk-solid-radio-group',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => RadioGroup), multi: true },
  ],
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    @if (label) {
      <label [mkSolidPart]="parts().label">{{ label }}</label>
    }
    <div [mkSolidPart]="parts().list" (change)="keepControlled()" (focusout)="onTouched()">
      @for (row of rows(); track row.item.value) {
        <label [mkSolidPart]="row.parts.root">
          <input [mkSolidPart]="row.parts.input" />
          <span [mkSolidPart]="row.parts.text">
            <span>{{ row.item.label }}</span>
            @if (row.item.description) {
              <span [mkSolidPart]="row.parts.description">{{ row.item.description }}</span>
            }
          </span>
        </label>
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
export class RadioGroup extends ValueFieldComponent<RadioGroupSnapshot, RadioGroupEvent, RadioGroupProps, string> {
  /** Options in order. */
  @Input({ required: true }) items: RadioOption[] = [];
  /** Selected value. Use with `[(value)]`, or bind the component with Angular forms. */
  @Input() value?: string;
  /** Initially selected value when nothing is bound. */
  @Input() defaultValue?: string;
  /** Error text below the options. Also marks the group invalid. */
  @Input() error?: string;
  /** Column or row of options. */
  @Input() orientation: 'vertical' | 'horizontal' = 'vertical';
  /** Blocks form submission until an option is selected. Needs `name`. */
  @Input({ transform: booleanAttribute }) required = false;
  /** Fires with the value of the option the user selected. */
  @Output() readonly valueChange = new EventEmitter<string>();

  protected readonly parts = computed(() =>
    connectRadioGroup(this.controlId, this.snapshot(), this.send, {
      ...this.fieldView(),
      hasError: Boolean(this.error),
      required: this.required,
      name: this.name,
      orientation: this.orientation,
    })
  );

  protected readonly rows = computed(() => {
    const parts = this.parts();
    return this.items.map((item) => ({
      item,
      parts: parts.getItem({ ...item, hasDescription: Boolean(item.description) }),
    }));
  });

  protected override createMachine = createRadioGroupMachine;

  protected override readProps(): RadioGroupProps {
    return {
      items: this.items,
      value: this.value,
      defaultValue: this.defaultValue,
      disabled: this.disabled,
      autoSelect: false,
      onValueChange: (next) => {
        this.onModelChange(next);
        this.valueChange.emit(next);
      },
    };
  }

  protected override onRendered(): void {
    this.applyRoot(this.parts().root);
  }

  protected override reset(): void {
    if (this.value === undefined) this.send({ type: 'SYNC_EXTERNAL', value: this.defaultValue ?? null });
  }

  protected override writeElement(): void {
    const { value } = this.bridge.snapshot();
    this.host.querySelectorAll('input').forEach((input) => {
      input.checked = input.value === value;
    });
  }

  writeValue(value: string | null): void {
    this.send({ type: 'SYNC_EXTERNAL', value: value || null });
  }
}

@Component({
  selector: 'mk-solid-slider',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Slider), multi: true },
  ],
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    @if (label || showValue) {
      <div [mkSolidPart]="parts().header">
        @if (label) {
          <label [mkSolidPart]="parts().label">{{ label }}</label>
        }
        @if (showValue) {
          <span [mkSolidPart]="parts().value">{{ valueText() ?? snapshot().value }}</span>
        }
      </div>
    }
    <input
      #range
      [mkSolidPart]="parts().input"
      [style.--mk-slider-ratio]="parts().ratio"
      (input)="keepControlled()"
      (blur)="onTouched()"
    />
    @if (description) {
      <span [mkSolidPart]="parts().description">{{ description }}</span>
    }
  `,
})
export class Slider extends ValueFieldComponent<SliderSnapshot, SliderEvent, SliderProps, number> {
  /** Value. Use with `[(value)]`, or bind the component with Angular forms. */
  @Input() value?: number;
  /** Initial value when nothing is bound. Defaults to `min`. */
  @Input() defaultValue?: number;
  /** Lowest value. */
  @Input({ transform: numberAttribute }) min = 0;
  /** Highest value. */
  @Input({ transform: numberAttribute }) max = 100;
  /** Size of one step. */
  @Input({ transform: numberAttribute }) step = 1;
  /** Shows the value next to the label. */
  @Input({ transform: booleanAttribute }) showValue = false;
  /** Text of the value, on screen and for screen readers. */
  @Input() formatValue?: (value: number) => string;
  /** Keeps the value visible but fixed. */
  @Input({ transform: booleanAttribute }) readOnly = false;
  /** Fires while the thumb moves. For one event at the end, use `valueCommit`. */
  @Output() readonly valueChange = new EventEmitter<number>();
  /** Once, when the user lets go. */
  @Output() readonly valueCommit = new EventEmitter<number>();

  @ViewChild('range', { static: true }) private range?: ElementRef<HTMLInputElement>;

  protected readonly valueText = computed(() => this.formatValue?.(this.snapshot().value));

  protected readonly parts = computed(() =>
    connectSliderField(this.controlId, this.snapshot(), this.send, {
      ...this.fieldView(),
      name: this.name,
      valueText: this.valueText(),
    })
  );

  /** The real range input. */
  get element(): HTMLInputElement {
    return this.range!.nativeElement;
  }

  protected override createMachine = createSliderMachine;

  protected override readProps(): SliderProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      min: this.min,
      max: this.max,
      step: this.step,
      disabled: this.disabled,
      readOnly: this.readOnly,
      onValueChange: (next) => {
        this.onModelChange(next);
        this.valueChange.emit(next);
      },
      onValueCommit: (next) => this.valueCommit.emit(next),
    };
  }

  protected override onRendered(): void {
    this.applyRoot(this.parts().root);
  }

  protected override reset(): void {
    if (this.value === undefined) this.send({ type: 'SYNC_EXTERNAL', value: this.defaultValue ?? this.min });
  }

  protected override writeElement(): void {
    this.element.value = String(this.bridge.snapshot().value);
  }

  writeValue(value: number | null): void {
    this.send({ type: 'SYNC_EXTERNAL', value: value ?? this.min });
  }
}

@Component({
  selector: 'mk-solid-number-input',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => NumberInput), multi: true },
  ],
  host: { '[attr.placeholder]': 'null', '[attr.required]': 'null' },
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    @if (label) {
      <label [mkSolidPart]="parts().label">{{ label }}</label>
    }
    <div [mkSolidPart]="parts().field" (keydown.enter)="renderNow()">
      <button [mkSolidPart]="parts().decrement"><mk-solid-icon name="minus" /></button>
      <input #field [mkSolidPart]="parts().input" (blur)="onTouched()" />
      <button [mkSolidPart]="parts().increment"><mk-solid-icon name="plus" /></button>
    </div>
    @if (parts().hiddenInput; as hidden) {
      <input [mkSolidPart]="hidden" />
    }
    @if (error) {
      <span [mkSolidPart]="parts().error">{{ error }}</span>
    }
    @if (description) {
      <span [mkSolidPart]="parts().description">{{ description }}</span>
    }
  `,
})
export class NumberInput extends ValueFieldComponent<NumberFieldSnapshot, NumberFieldEvent, NumberFieldProps, number | null> {
  /** Number, or `null` when empty. Use with `[(value)]`, or bind the component with Angular forms. */
  @Input() value?: number | null;
  /** Initial number when nothing is bound. */
  @Input() defaultValue?: number | null;
  /** Lowest number allowed. A lower one that was typed is raised to it. */
  @Input() min?: number;
  /** Highest number allowed. A higher one that was typed is lowered to it. */
  @Input() max?: number;
  /** Size of one step. A typed number is rounded to as many decimals as the step has. */
  @Input({ transform: numberAttribute }) step = 1;
  /** Character between the whole number and its decimals. */
  @Input() decimalSeparator?: string;
  /** Error text below the field. Also marks the field invalid. */
  @Input() error?: string;
  /** Marks the field invalid without an error message. */
  @Input({ transform: booleanAttribute }) invalid = false;
  /** Hint shown while the field is empty. */
  @Input() placeholder?: string;
  /** Keeps the number visible but fixed. */
  @Input({ transform: booleanAttribute }) readOnly = false;
  /**
   * Makes the browser block form submission while the field is empty. With Angular forms, the `<form>` needs
   * `ngNativeValidate` for that.
   */
  @Input({ transform: booleanAttribute }) required = false;
  /** After a step, on Enter, and when the field loses focus. */
  @Output() readonly valueChange = new EventEmitter<number | null>();

  @ViewChild('field', { static: true }) private field?: ElementRef<HTMLInputElement>;
  protected readonly messages = injectMessages();
  private readonly app = inject(ApplicationRef);

  /** Enter submits the form right after this event, and an app without zone.js renders later than that. */
  protected renderNow(): void {
    this.app.tick();
  }

  protected readonly parts = computed(() =>
    connectNumberInput(this.controlId, this.snapshot(), this.send, {
      ...this.fieldView(),
      hasError: Boolean(this.error),
      invalid: this.invalid,
      required: this.required,
      name: this.name,
      placeholder: this.placeholder,
      incrementLabel: this.messages().increase,
      decrementLabel: this.messages().decrease,
    })
  );

  /** The real input element. */
  get element(): HTMLInputElement {
    return this.field!.nativeElement;
  }

  protected override createMachine = createNumberFieldMachine;

  protected override readProps(): NumberFieldProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      min: this.min,
      max: this.max,
      step: this.step,
      decimalSeparator: this.decimalSeparator,
      disabled: this.disabled,
      readOnly: this.readOnly,
      required: this.required,
      onValueChange: (next) => {
        this.onModelChange(next);
        this.valueChange.emit(next);
      },
    };
  }

  protected override onRendered(): void {
    this.applyRoot(this.parts().root);
  }

  protected override reset(): void {
    if (this.value === undefined) this.send({ type: 'SYNC_EXTERNAL', value: this.defaultValue ?? null });
  }

  protected override writeElement(): void {
    this.element.value = this.bridge.snapshot().inputValue;
  }

  writeValue(value: number | null): void {
    this.send({ type: 'SYNC_EXTERNAL', value });
  }
}
