export { MkNumberInputComponent, MkSliderComponent } from './fields.js';
export { MkProgressComponent } from './display.js';
export { MkAccordionComponent } from './navigation.js';
import {
  Component,
  EventEmitter,
  Input,
  numberAttribute,
  Output,
  signal,
  type OnChanges,
  type OnDestroy,
  type OnInit,
} from '@angular/core';
import {
  createRadioGroupMachine,
  createRatingMachine,
  type RadioGroupEvent,
  type RadioGroupProps,
  type RadioGroupSnapshot,
  type RadioItemSpec,
  type RatingEvent,
  type RatingProps,
  type RatingSnapshot,
} from '@monok-ui/core';
import { copyTextToClipboard } from '@monok-ui/dom';
import {
  createMachineSignal,
  type MachineSignalBridge,
} from './machine-signal.js';

export * from './select.js';
export * from './overlays.js';
export { MkDropdownMenuComponent, MkPopoverComponent, MkTooltipDirective, type MkMenuEntry, type MkMenuItem } from './popups.js';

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
  selector: 'mk-copy-button',
  standalone: true,
  template: `
    <button
      type="button"
      data-scope="button"
      data-part="root"
      data-size="sm"
      [attr.data-variant]="status() === 'copied' ? 'primary' : 'surface'"
      [attr.data-state]="status() === 'copied' ? 'completed' : status()"
      (click)="copy()"
    >
      <span aria-live="polite">{{ status() === 'copied' ? copiedLabel : status() === 'error' ? errorLabel : label }}</span>
    </button>
  `,
})
export class MkCopyButtonComponent implements OnDestroy {
  /** The text to copy. */
  @Input({ required: true }) value = '';
  @Input() label = '复制';
  @Input() copiedLabel = '已复制 ✓';
  /** Shown when the browser does not allow copying. */
  @Input() errorLabel = '复制失败';
  @Input({ transform: numberAttribute }) resetAfterMs = 1600;
  /** Emits the text after it was copied. Not named `copy`, which is an event of the browser. */
  @Output() readonly copied = new EventEmitter<string>();
  /** Emits when the text could not be copied. */
  @Output() readonly copyError = new EventEmitter<void>();

  protected readonly status = signal<'idle' | 'copied' | 'error'>('idle');
  private timer?: ReturnType<typeof setTimeout>;
  private attempt = 0;

  protected async copy(): Promise<void> {
    const current = ++this.attempt;
    const value = this.value;
    const copied = await copyTextToClipboard(value);
    if (current !== this.attempt) return;
    this.status.set(copied ? 'copied' : 'error');
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.status.set('idle'), this.resetAfterMs);
    if (copied) this.copied.emit(value);
    else this.copyError.emit();
  }

  ngOnDestroy(): void {
    // An answer that arrives after the button is gone must not change anything.
    this.attempt += 1;
    clearTimeout(this.timer);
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
