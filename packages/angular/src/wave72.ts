import { ChangeDetectionStrategy, Component, Input, OnChanges, OnDestroy, OnInit } from '@angular/core';
import {
  createNumberFieldMachine,
  negotiateLanguage,
  type NumberFieldEvent,
  type NumberFieldProps,
  type NumberFieldSnapshot,
} from '@monok-ui/core';
import { createMachineSignal, type MachineSignalBridge } from './machine-signal.js';
import { isImeComposing } from '@monok-ui/dom';

let nextNumberFieldSeq = 0;

@Component({
  selector: 'mk-number-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      data-scope="number-field"
      data-part="root"
      [attr.data-disabled]="bridge.snapshot().disabled ? 'true' : null"
      [attr.data-invalid]="bridge.snapshot().invalid ? 'true' : null"
    >
      <label [attr.for]="inputId" data-scope="number-field" data-part="label">{{ label }}</label>
      <div data-scope="number-field" data-part="group">
        <button
          type="button"
          data-scope="number-field"
          data-part="decrement"
          [attr.aria-label]="decrementLabel"
          [disabled]="!bridge.snapshot().canDecrement"
          (click)="bridge.send({ type: 'DECREMENT' })"
        >
          -
        </button>
        <input
          [id]="inputId"
          type="text"
          [attr.role]="bridge.snapshot().role"
          [attr.inputmode]="bridge.snapshot().inputMode"
          [value]="bridge.snapshot().inputValue"
          [disabled]="bridge.snapshot().disabled"
          [readOnly]="bridge.snapshot().readOnly"
          [required]="bridge.snapshot().required"
          [attr.aria-invalid]="bridge.snapshot().invalid ? 'true' : null"
          [attr.aria-valuenow]="bridge.snapshot().ariaValueNow ?? null"
          [attr.aria-valuemin]="bridge.snapshot().ariaValueMin ?? null"
          [attr.aria-valuemax]="bridge.snapshot().ariaValueMax ?? null"
          [attr.aria-valuetext]="bridge.snapshot().ariaValueText ?? null"
          data-scope="number-field"
          data-part="input"
          (input)="onInput($event)"
          (blur)="bridge.send({ type: 'COMMIT' })"
          (keydown)="onKeydown($event)"
        />
        <button
          type="button"
          data-scope="number-field"
          data-part="increment"
          [attr.aria-label]="incrementLabel"
          [disabled]="!bridge.snapshot().canIncrement"
          (click)="bridge.send({ type: 'INCREMENT' })"
        >
          +
        </button>
      </div>
    </div>
  `,
})
export class MkNumberFieldComponent implements OnInit, OnChanges, OnDestroy {
  @Input() value?: number | null;
  @Input() defaultValue?: number | null;
  @Input() min?: number;
  @Input() max?: number;
  @Input() step = 1;
  @Input() decimalSeparator?: string;
  @Input() groupSeparator?: string;
  @Input() label = 'Value';
  @Input() decrementLabel = 'Decrease';
  @Input() incrementLabel = 'Increase';
  @Input() disabled = false;
  @Input() readOnly = false;
  @Input() required = false;
  @Input() invalid = false;

  readonly inputId = `mk-number-field-${++nextNumberFieldSeq}`;

  private _bridge?: MachineSignalBridge<NumberFieldSnapshot, NumberFieldEvent, NumberFieldProps>;

  get bridge(): MachineSignalBridge<NumberFieldSnapshot, NumberFieldEvent, NumberFieldProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createNumberFieldMachine(this.buildProps()));
    }
    return this._bridge;
  }

  private buildProps(): NumberFieldProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      min: this.min,
      max: this.max,
      step: this.step,
      decimalSeparator: this.decimalSeparator,
      groupSeparator: this.groupSeparator,
      disabled: this.disabled,
      readOnly: this.readOnly,
      required: this.required,
      invalid: this.invalid,
    };
  }

  onInput(event: Event): void {
    this.bridge.send({ type: 'SET_INPUT', raw: (event.target as HTMLInputElement).value });
  }

  onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    const s = this.bridge.snapshot();
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.bridge.send({ type: 'INCREMENT' });
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.bridge.send({ type: 'DECREMENT' });
    } else if (event.key === 'Home' && s.min !== undefined) {
      event.preventDefault();
      this.bridge.send({ type: 'SET_MIN' });
    } else if (event.key === 'End' && s.max !== undefined) {
      event.preventDefault();
      this.bridge.send({ type: 'SET_MAX' });
    } else if (event.key === 'Enter') {
      this.bridge.send({ type: 'COMMIT' });
    }
  }

  ngOnInit(): void {
    this.bridge.replaceProps(this.buildProps());
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-accept-language-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="accept-language" data-part="root" [attr.data-matched]="matched ? 'true' : 'false'">{{ matched ?? 'No match' }}</span>`,
})
export class MkAcceptLanguageBadgeComponent {
  @Input() header = '';
  @Input() supported: readonly string[] = [];
  @Input() fallback?: string;

  get matched(): string | null {
    return negotiateLanguage(this.header, this.supported, this.fallback);
  }
}
