import {
  Component,
  EventEmitter,
  Input,
  Output,
  computed,
  forwardRef,
  type OnChanges,
  type OnDestroy,
  type OnInit,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import {
  createCheckboxMachine,
  createInputMachine,
  type CheckboxEvent,
  type CheckboxProps,
  type CheckboxSnapshot,
  type CheckedState,
  type InputEvent,
  type InputProps,
  type InputSnapshot,
} from '@monok-ui/core';
import { connectCheckbox, connectInput } from '@monok-ui/dom';
import { createMachineSignal, type MachineSignalBridge } from './machine-signal.js';

@Component({
  selector: 'mk-checkbox',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MkCheckboxComponent),
      multi: true,
    },
  ],
  template: `
    <div [attr.data-scope]="'checkbox'" [attr.data-part]="'root'" [attr.data-state]="bridge.snapshot().state">
      <button
        type="button"
        role="checkbox"
        [disabled]="bridge.snapshot().disabled"
        [attr.aria-checked]="parts().control.attrs['aria-checked']"
        (click)="toggle()"
        (blur)="onBlur()"
      >
        <span aria-hidden="true">{{ bridge.snapshot().indeterminate ? '−' : bridge.snapshot().checked ? '✓' : '' }}</span>
      </button>
      @if (label) {
        <span (click)="toggle()">{{ label }}</span>
      }
    </div>
  `,
})
export class MkCheckboxComponent implements ControlValueAccessor, OnInit, OnChanges, OnDestroy {
  @Input() checked?: CheckedState;
  @Input() defaultChecked: CheckedState = false;
  @Input() disabled = false;
  @Input() readOnly = false;
  @Input() required = false;
  @Input() name?: string;
  @Input() value?: string;
  @Input() label?: string;
  @Output() checkedChange = new EventEmitter<CheckedState>();

  private onChangeFn: (value: CheckedState) => void = () => {};
  private onTouchedFn: () => void = () => {};
  private _bridge: MachineSignalBridge<CheckboxSnapshot, CheckboxEvent, CheckboxProps> | null = null;

  private buildProps(): CheckboxProps {
    return {
      checked: this.checked,
      defaultChecked: this.defaultChecked,
      disabled: this.disabled,
      readOnly: this.readOnly,
      required: this.required,
      name: this.name,
      value: this.value,
      onCheckedChange: (next) => {
        this.onChangeFn(next);
        this.checkedChange.emit(next);
      },
    };
  }

  get bridge(): MachineSignalBridge<CheckboxSnapshot, CheckboxEvent, CheckboxProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createCheckboxMachine(this.buildProps()));
    }
    return this._bridge;
  }

  readonly parts = computed(() =>
    connectCheckbox(this.bridge.snapshot(), this.bridge.send, {
      name: this.name,
      value: this.value,
    })
  );

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    if (!this._bridge) return;
    this._bridge.replaceProps(this.buildProps());
  }

  writeValue(value: CheckedState): void {
    this.bridge.send({ type: 'SYNC_EXTERNAL', value: value ?? false });
  }

  registerOnChange(fn: (value: CheckedState) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (this._bridge) this._bridge.replaceProps(this.buildProps());
  }

  toggle(): void {
    this.bridge.send({ type: 'TOGGLE' });
    this.onTouchedFn();
  }

  onBlur(): void {
    this.bridge.send({ type: 'BLUR' });
    this.onTouchedFn();
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-input',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MkInputComponent),
      multi: true,
    },
  ],
  template: `
    <div data-scope="input" data-part="root">
      @if (label) {
        <label data-scope="input" data-part="label">{{ label }}</label>
      }
      <div data-scope="input" data-part="field" [attr.data-focus]="bridge.snapshot().focused ? 'true' : null">
        <input
          data-scope="input"
          data-part="control"
          [type]="type"
          [value]="bridge.snapshot().value"
          [placeholder]="placeholder ?? ''"
          [disabled]="bridge.snapshot().disabled"
          [readonly]="bridge.snapshot().readOnly"
          [attr.aria-invalid]="bridge.snapshot().invalid ? 'true' : null"
          (focus)="onFocus()"
          (blur)="onBlur()"
          (input)="onInput($event)"
        />
        @if (bridge.snapshot().showClear) {
          <button type="button" data-scope="input" data-part="clear-trigger" (click)="clear()">清除</button>
        }
      </div>
    </div>
  `,
})
export class MkInputComponent implements ControlValueAccessor, OnInit, OnChanges, OnDestroy {
  @Input() value?: string;
  @Input() defaultValue = '';
  @Input() label?: string;
  @Input() placeholder?: string;
  @Input() type = 'text';
  @Input() disabled = false;
  @Input() readOnly = false;
  @Input() required = false;
  @Input() invalid = false;
  @Input() clearable = false;
  @Input() maxLength?: number;
  @Output() valueChange = new EventEmitter<string>();

  private onChangeFn: (value: string) => void = () => {};
  private onTouchedFn: () => void = () => {};
  private _bridge: MachineSignalBridge<InputSnapshot, InputEvent, InputProps> | null = null;

  private buildProps(): InputProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      disabled: this.disabled,
      readOnly: this.readOnly,
      required: this.required,
      invalid: this.invalid,
      clearable: this.clearable,
      maxLength: this.maxLength,
      onValueChange: (next) => {
        this.onChangeFn(next);
        this.valueChange.emit(next);
      },
    };
  }

  get bridge(): MachineSignalBridge<InputSnapshot, InputEvent, InputProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createInputMachine(this.buildProps()));
    }
    return this._bridge;
  }

  readonly parts = computed(() =>
    connectInput(this.bridge.snapshot(), this.bridge.send, {
      type: this.type,
      placeholder: this.placeholder,
    })
  );

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    if (!this._bridge) return;
    this._bridge.replaceProps(this.buildProps());
  }

  writeValue(value: string): void {
    this.bridge.send({ type: 'SYNC_EXTERNAL', value: value ?? '' });
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (this._bridge) this._bridge.replaceProps(this.buildProps());
  }

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    if (target) this.bridge.send({ type: 'CHANGE', value: target.value });
  }

  clear(): void {
    this.bridge.send({ type: 'CLEAR' });
  }

  onFocus(): void {
    this.bridge.send({ type: 'FOCUS' });
  }

  onBlur(): void {
    this.bridge.send({ type: 'BLUR' });
    this.onTouchedFn();
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}
