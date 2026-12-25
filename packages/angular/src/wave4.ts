import {
  Component,
  EventEmitter,
  Input,
  Output,
  forwardRef,
  type OnChanges,
  type OnDestroy,
  type OnInit,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import {
  createAccordionMachine,
  createDialogMachine,
  createNumberInputMachine,
  createProgressMachine,
  createRadioGroupMachine,
  createRatingMachine,
  createSelectMachine,
  createSliderMachine,
  type AccordionEvent,
  type AccordionItemSpec,
  type AccordionProps,
  type AccordionSnapshot,
  type DialogEvent,
  type DialogProps,
  type DialogSnapshot,
  type NumberInputEvent,
  type NumberInputProps,
  type NumberInputSnapshot,
  type ProgressEvent,
  type ProgressProps,
  type ProgressSnapshot,
  type RadioGroupEvent,
  type RadioGroupProps,
  type RadioGroupSnapshot,
  type RadioItemSpec,
  type RatingEvent,
  type RatingProps,
  type RatingSnapshot,
  type SelectEvent,
  type SelectOptionSpec,
  type SelectProps,
  type SelectSnapshot,
  type SliderEvent,
  type SliderProps,
  type SliderSnapshot,
} from '@monok-ui/core';
import { createMachineSignal, type MachineSignalBridge } from './machine-signal.js';

@Component({
  selector: 'mk-accordion',
  standalone: true,
  template: `
    <div data-scope="accordion" data-part="root">
      @for (item of items; track item.value) {
        <div data-scope="accordion" data-part="item" [attr.data-state]="bridge.snapshot().value.includes(item.value) ? 'open' : 'closed'">
          <button
            type="button"
            data-scope="accordion"
            data-part="trigger"
            [disabled]="item.disabled"
            [attr.aria-expanded]="bridge.snapshot().value.includes(item.value) ? 'true' : 'false'"
            (click)="toggle(item.value)"
          >
            <span>{{ item.title }}</span>
            <span aria-hidden="true">⌄</span>
          </button>
          @if (bridge.snapshot().value.includes(item.value)) {
            <div data-scope="accordion" data-part="content">{{ item.content }}</div>
          }
        </div>
      }
    </div>
  `,
})
export class MkAccordionComponent implements OnInit, OnChanges, OnDestroy {
  @Input() value?: string[];
  @Input() defaultValue: string[] = [];
  @Input() items: Array<AccordionItemSpec & { title: string; content: string }> = [];
  @Input() multiple = false;
  @Input() collapsible = true;
  @Output() valueChange = new EventEmitter<string[]>();

  private _bridge: MachineSignalBridge<AccordionSnapshot, AccordionEvent, AccordionProps> | null = null;

  private buildProps(): AccordionProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      items: this.items.map(({ value, disabled }) => ({ value, disabled })),
      multiple: this.multiple,
      collapsible: this.collapsible,
      onValueChange: (next) => this.valueChange.emit(next),
    };
  }

  get bridge(): MachineSignalBridge<AccordionSnapshot, AccordionEvent, AccordionProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createAccordionMachine(this.buildProps()));
    }
    return this._bridge;
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  toggle(val: string): void {
    this.bridge.send({ type: 'TOGGLE', value: val });
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-slider',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MkSliderComponent),
      multi: true,
    },
  ],
  template: `
    <div data-scope="slider" data-part="root">
      <div
        role="slider"
        tabindex="0"
        [attr.aria-valuemin]="bridge.snapshot().min"
        [attr.aria-valuemax]="bridge.snapshot().max"
        [attr.aria-valuenow]="bridge.snapshot().value"
        [attr.aria-disabled]="bridge.snapshot().disabled ? 'true' : null"
        data-scope="slider"
        data-part="thumb"
        (keydown)="onKeyDown($event)"
      >
        {{ bridge.snapshot().value }}
      </div>
    </div>
  `,
})
export class MkSliderComponent implements ControlValueAccessor, OnInit, OnChanges, OnDestroy {
  @Input() value?: number;
  @Input() defaultValue = 0;
  @Input() min = 0;
  @Input() max = 100;
  @Input() step = 1;
  @Input() disabled = false;
  @Output() valueChange = new EventEmitter<number>();

  private onChangeFn: (val: number) => void = () => {};
  private onTouchedFn: () => void = () => {};
  private _bridge: MachineSignalBridge<SliderSnapshot, SliderEvent, SliderProps> | null = null;

  private buildProps(): SliderProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      min: this.min,
      max: this.max,
      step: this.step,
      disabled: this.disabled,
      onValueChange: (next) => {
        this.onChangeFn(next);
        this.valueChange.emit(next);
      },
    };
  }

  get bridge(): MachineSignalBridge<SliderSnapshot, SliderEvent, SliderProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createSliderMachine(this.buildProps()));
    }
    return this._bridge;
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  writeValue(val: number): void {
    if (Number.isFinite(val)) {
      this.bridge.send({ type: 'SET', value: val });
    }
  }

  registerOnChange(fn: (val: number) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this._bridge?.replaceProps(this.buildProps());
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.bridge.send({ type: 'STEP', direction: 'inc', large: event.shiftKey });
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
      event.preventDefault();
      this.bridge.send({ type: 'STEP', direction: 'dec', large: event.shiftKey });
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.bridge.send({ type: 'SET_BOUND', bound: 'min' });
    } else if (event.key === 'End') {
      event.preventDefault();
      this.bridge.send({ type: 'SET_BOUND', bound: 'max' });
    }
    this.onTouchedFn();
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-select',
  standalone: true,
  template: `
    <div data-scope="select" data-part="root">
      <button
        type="button"
        role="combobox"
        data-scope="select"
        data-part="trigger"
        [attr.aria-expanded]="bridge.snapshot().open ? 'true' : 'false'"
        [disabled]="bridge.snapshot().disabled"
        (click)="bridge.send({ type: 'TOGGLE' })"
      >
        {{ bridge.snapshot().selectedOption?.label ?? placeholder }}
      </button>
      @if (bridge.snapshot().present) {
        <div role="listbox" data-scope="select" data-part="listbox">
          @for (item of items; track item.value) {
            <button
              type="button"
              role="option"
              data-scope="select"
              data-part="option"
              [disabled]="item.disabled"
              [attr.aria-selected]="bridge.snapshot().value === item.value ? 'true' : 'false'"
              (click)="bridge.send({ type: 'SELECT', value: item.value })"
            >
              {{ item.label }}
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class MkSelectComponent implements OnInit, OnChanges, OnDestroy {
  @Input() value?: string;
  @Input() defaultValue?: string;
  @Input() items: SelectOptionSpec[] = [];
  @Input() placeholder = '请选择…';
  @Input() disabled = false;
  @Output() valueChange = new EventEmitter<string>();

  private _bridge: MachineSignalBridge<SelectSnapshot, SelectEvent, SelectProps> | null = null;

  private buildProps(): SelectProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      items: this.items,
      disabled: this.disabled,
      onValueChange: (next) => this.valueChange.emit(next),
    };
  }

  get bridge(): MachineSignalBridge<SelectSnapshot, SelectEvent, SelectProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createSelectMachine(this.buildProps()));
    }
    return this._bridge;
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-number-input',
  standalone: true,
  template: `
    <div role="group" data-scope="stepper" data-part="root">
      <button type="button" data-scope="stepper" data-part="btn" [disabled]="!bridge.snapshot().canDecrement" (click)="bridge.send({ type: 'DECREMENT' })">−</button>
      <span role="spinbutton" data-scope="stepper" data-part="value" [attr.aria-valuenow]="bridge.snapshot().value">{{ bridge.snapshot().formattedValue }}</span>
      <button type="button" data-scope="stepper" data-part="btn" [disabled]="!bridge.snapshot().canIncrement" (click)="bridge.send({ type: 'INCREMENT' })">+</button>
    </div>
  `,
})
export class MkNumberInputComponent implements OnInit, OnChanges, OnDestroy {
  @Input() value?: number;
  @Input() defaultValue = 0;
  @Input() min?: number;
  @Input() max?: number;
  @Input() step = 1;
  @Input() disabled = false;
  @Output() valueChange = new EventEmitter<number>();

  private _bridge: MachineSignalBridge<NumberInputSnapshot, NumberInputEvent, NumberInputProps> | null = null;

  private buildProps(): NumberInputProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      min: this.min,
      max: this.max,
      step: this.step,
      disabled: this.disabled,
      onValueChange: (next) => this.valueChange.emit(next),
    };
  }

  get bridge(): MachineSignalBridge<NumberInputSnapshot, NumberInputEvent, NumberInputProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createNumberInputMachine(this.buildProps()));
    }
    return this._bridge;
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-segmented-control',
  standalone: true,
  template: `
    <div role="radiogroup" data-scope="segmented" data-part="root">
      @for (item of items; track item.value) {
        <button
          type="button"
          role="radio"
          data-scope="segmented"
          data-part="item"
          [disabled]="bridge.snapshot().disabled || item.disabled"
          [attr.aria-checked]="bridge.snapshot().value === item.value ? 'true' : 'false'"
          [attr.data-state]="bridge.snapshot().value === item.value ? 'checked' : 'unchecked'"
          (click)="bridge.send({ type: 'SELECT', value: item.value })"
        >
          {{ item.label }}
        </button>
      }
    </div>
  `,
})
export class MkSegmentedControlComponent implements OnInit, OnChanges, OnDestroy {
  @Input() value?: string;
  @Input() defaultValue?: string;
  @Input() items: Array<RadioItemSpec & { label: string }> = [];
  @Input() disabled = false;
  @Output() valueChange = new EventEmitter<string>();

  private _bridge: MachineSignalBridge<RadioGroupSnapshot, RadioGroupEvent, RadioGroupProps> | null = null;

  private buildProps(): RadioGroupProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      items: this.items.map(({ value, disabled }) => ({ value, disabled })),
      disabled: this.disabled,
      onValueChange: (next) => this.valueChange.emit(next),
    };
  }

  get bridge(): MachineSignalBridge<RadioGroupSnapshot, RadioGroupEvent, RadioGroupProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createRadioGroupMachine(this.buildProps()));
    }
    return this._bridge;
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-alert-dialog',
  standalone: true,
  template: `
    @if (bridge.snapshot().present) {
      <div data-scope="dialog" data-part="backdrop" [attr.data-state]="bridge.snapshot().state">
        <div role="alertdialog" aria-modal="true" data-scope="dialog" data-part="content">
          <h2 data-scope="dialog" data-part="title">{{ title }}</h2>
          @if (description) {
            <p data-scope="dialog" data-part="description">{{ description }}</p>
          }
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">
            <button type="button" data-scope="button" data-part="root" data-variant="surface" data-size="sm" (click)="cancel()">{{ cancelLabel }}</button>
            <button type="button" data-scope="button" data-part="root" data-variant="primary" data-size="sm" (click)="confirm()">{{ confirmLabel }}</button>
          </div>
        </div>
      </div>
    }
  `,
})
export class MkAlertDialogComponent implements OnInit, OnChanges, OnDestroy {
  @Input() open?: boolean;
  @Input() defaultOpen = false;
  @Input() title = '';
  @Input() description?: string;
  @Input() confirmLabel = '确认';
  @Input() cancelLabel = '取消';
  @Output() openChange = new EventEmitter<boolean>();
  @Output() confirmed = new EventEmitter<void>();

  private _bridge: MachineSignalBridge<DialogSnapshot, DialogEvent, DialogProps> | null = null;

  private buildProps(): DialogProps {
    return {
      open: this.open,
      defaultOpen: this.defaultOpen,
      closeOnBackdrop: false,
      closeOnEscape: false,
      onOpenChange: (o) => this.openChange.emit(o),
    };
  }

  get bridge(): MachineSignalBridge<DialogSnapshot, DialogEvent, DialogProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createDialogMachine(this.buildProps()));
    }
    return this._bridge;
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  cancel(): void {
    this.bridge.send({ type: 'REQUEST_CLOSE', reason: 'close-trigger' });
  }

  confirm(): void {
    this.confirmed.emit();
    this.bridge.send({ type: 'REQUEST_CLOSE', reason: 'programmatic' });
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-progress',
  standalone: true,
  template: `
    <div
      role="progressbar"
      data-scope="progress"
      data-part="root"
      [attr.aria-valuemin]="bridge.snapshot().min"
      [attr.aria-valuemax]="bridge.snapshot().max"
      [attr.aria-valuenow]="bridge.snapshot().indeterminate ? null : bridge.snapshot().value"
    >
      <div data-scope="progress" data-part="indicator" [style.width.%]="bridge.snapshot().percent ?? 0"></div>
    </div>
  `,
})
export class MkProgressComponent implements OnInit, OnChanges, OnDestroy {
  @Input() value?: number | null;
  @Input() defaultValue: number | null = 0;
  @Input() min = 0;
  @Input() max = 100;

  private _bridge: MachineSignalBridge<ProgressSnapshot, ProgressEvent, ProgressProps> | null = null;

  private buildProps(): ProgressProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      min: this.min,
      max: this.max,
    };
  }

  get bridge(): MachineSignalBridge<ProgressSnapshot, ProgressEvent, ProgressProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createProgressMachine(this.buildProps()));
    }
    return this._bridge;
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-rating',
  standalone: true,
  template: `
    <div role="radiogroup" data-scope="rating" data-part="root">
      @for (star of stars(); track star) {
        <button
          type="button"
          role="radio"
          data-scope="rating"
          data-part="star"
          [disabled]="bridge.snapshot().disabled"
          [attr.aria-checked]="bridge.snapshot().value === star ? 'true' : 'false'"
          (click)="bridge.send({ type: 'SET', value: star })"
        >
          {{ star <= bridge.snapshot().value ? '★' : '☆' }}
        </button>
      }
    </div>
  `,
})
export class MkRatingComponent implements OnInit, OnChanges, OnDestroy {
  @Input() value?: number;
  @Input() defaultValue = 0;
  @Input() max = 5;
  @Input() disabled = false;
  @Input() readOnly = false;
  @Output() valueChange = new EventEmitter<number>();

  private _bridge: MachineSignalBridge<RatingSnapshot, RatingEvent, RatingProps> | null = null;

  private buildProps(): RatingProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      max: this.max,
      disabled: this.disabled,
      readOnly: this.readOnly,
      onValueChange: (next) => this.valueChange.emit(next),
    };
  }

  get bridge(): MachineSignalBridge<RatingSnapshot, RatingEvent, RatingProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createRatingMachine(this.buildProps()));
    }
    return this._bridge;
  }

  stars(): number[] {
    return Array.from({ length: Math.max(1, this.max) }, (_, i) => i + 1);
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}
