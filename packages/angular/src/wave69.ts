import { ChangeDetectionStrategy, Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output } from '@angular/core';
import {
  createInputGroupMachine,
  createSpinnerMachine,
  type InputGroupEvent,
  type InputGroupProps,
  type InputGroupSnapshot,
  type SpinnerEvent,
  type SpinnerProps,
  type SpinnerSnapshot,
} from '@monok-ui/core';
import { createMachineSignal, type MachineSignalBridge } from './machine-signal.js';

@Component({
  selector: 'mk-input-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      data-scope="input-group"
      data-part="root"
      [attr.data-focused]="bridge.snapshot().focused ? 'true' : 'false'"
      [attr.data-disabled]="bridge.snapshot().disabled ? 'true' : 'false'"
      [attr.data-invalid]="bridge.snapshot().invalid ? 'true' : 'false'"
    >
      <span data-scope="input-group" data-part="prefix"><ng-content select="[prefix]" /></span>
      <input
        data-scope="input-group"
        data-part="input"
        type="text"
        [value]="bridge.snapshot().value"
        [placeholder]="placeholder"
        [disabled]="bridge.snapshot().disabled"
        [readOnly]="bridge.snapshot().readOnly"
        [attr.aria-invalid]="bridge.snapshot().invalid ? 'true' : null"
        (focus)="onFocus()"
        (blur)="onBlur()"
        (input)="onInput($event)"
      />
      @if (bridge.snapshot().showClear) {
        <button type="button" data-scope="input-group" data-part="clear" [attr.aria-label]="clearLabel" (click)="onClear()">×</button>
      }
      <span data-scope="input-group" data-part="suffix"><ng-content select="[suffix]" /></span>
    </div>
  `,
})
export class MkInputGroupComponent implements OnInit, OnChanges, OnDestroy {
  @Input() value?: string;
  @Input() defaultValue = '';
  @Input() placeholder = '';
  @Input() disabled = false;
  @Input() readOnly = false;
  @Input() invalid = false;
  @Input() clearable = false;
  @Input() clearLabel = 'Clear input';
  @Output() valueChange = new EventEmitter<string>();
  @Output() cleared = new EventEmitter<void>();

  private _bridge?: MachineSignalBridge<InputGroupSnapshot, InputGroupEvent, InputGroupProps>;

  get bridge(): MachineSignalBridge<InputGroupSnapshot, InputGroupEvent, InputGroupProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createInputGroupMachine(this.buildProps()));
    }
    return this._bridge;
  }

  private buildProps(): InputGroupProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      disabled: this.disabled,
      readOnly: this.readOnly,
      invalid: this.invalid,
      clearable: this.clearable,
      onValueChange: (next) => this.valueChange.emit(next),
      onClear: () => this.cleared.emit(),
    };
  }

  ngOnInit(): void {
    this.bridge.replaceProps(this.buildProps());
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  onFocus(): void {
    this.bridge.send({ type: 'FOCUS' });
  }

  onBlur(): void {
    this.bridge.send({ type: 'BLUR' });
  }

  onInput(event: Event): void {
    const target = event.target as HTMLInputElement | null;
    if (target) this.bridge.send({ type: 'SET_VALUE', value: target.value });
  }

  onClear(): void {
    this.bridge.send({ type: 'CLEAR' });
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-spinner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (bridge.snapshot().visible) {
      <span
        data-scope="spinner"
        data-part="root"
        [attr.data-phase]="bridge.snapshot().phase"
        [attr.data-reduced-motion]="bridge.snapshot().reducedMotion ? 'true' : 'false'"
        [attr.role]="bridge.snapshot().role ?? null"
        [attr.aria-live]="bridge.snapshot().ariaLive ?? null"
      >
        <span data-scope="spinner" data-part="ring" aria-hidden="true"></span>
        <span data-scope="spinner" data-part="label">{{ bridge.snapshot().label }}</span>
      </span>
    }
  `,
})
export class MkSpinnerComponent implements OnInit, OnChanges, OnDestroy {
  @Input() loading = true;
  @Input() delayMs = 0;
  @Input() label = 'Loading';
  @Input() reducedMotion = false;

  private _bridge?: MachineSignalBridge<SpinnerSnapshot, SpinnerEvent, SpinnerProps>;

  get bridge(): MachineSignalBridge<SpinnerSnapshot, SpinnerEvent, SpinnerProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(this.buildMachine());
    }
    return this._bridge;
  }

  private buildProps(): SpinnerProps {
    return {
      loading: this.loading,
      delayMs: this.delayMs,
      label: this.label,
      reducedMotion: this.reducedMotion,
    };
  }

  private buildMachine() {
    return createSpinnerMachine(this.buildProps());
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
