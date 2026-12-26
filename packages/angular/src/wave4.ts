export { MkNumberInputComponent, MkSliderComponent } from './fields.js';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  type OnChanges,
  type OnDestroy,
  type OnInit,
} from '@angular/core';
import {
  createAccordionMachine,
  createDialogMachine,
  createProgressMachine,
  createRadioGroupMachine,
  createRatingMachine,
  type AccordionEvent,
  type AccordionItemSpec,
  type AccordionProps,
  type AccordionSnapshot,
  type DialogEvent,
  type DialogProps,
  type DialogSnapshot,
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
} from '@monok-ui/core';
import {
  createMachineSignal,
  type MachineSignalBridge,
} from './machine-signal.js';

export * from './select.js';
export { MkDropdownMenuComponent, MkPopoverComponent, MkTooltipDirective, type MkMenuEntry, type MkMenuItem } from './popups.js';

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
