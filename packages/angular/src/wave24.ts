import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  type OnDestroy,
} from '@angular/core';
import {
  computeMeterState,
  createToolbarMachine,
  type MeterState,
  type ToolbarOrientation,
  type ToolbarToggleMode,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';
import { createMachineSignal } from './machine-signal.js';

@Component({
  selector: 'mk-meter',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="meter"
      data-scope="meter"
      data-part="root"
      [attr.data-status]="state.status"
      [attr.aria-label]="label"
      [attr.aria-valuemin]="state.min"
      [attr.aria-valuemax]="state.max"
      [attr.aria-valuenow]="state.value"
      [attr.aria-valuetext]="state.percent + '% (' + state.status + ')'"
    >
      <div
        data-part="track"
        style="inline-size: 100%; block-size: 8px; border-radius: 999px; overflow: hidden;"
      >
        <div
          data-part="indicator"
          [attr.data-status]="state.status"
          [style.inline-size.%]="state.percent"
          style="block-size: 100%; border-radius: 999px;"
        ></div>
      </div>
    </div>
  `,
})
export class MkMeterComponent {
  @Input() value = 0;
  @Input() min = 0;
  @Input() max = 1;
  @Input() low?: number;
  @Input() high?: number;
  @Input() optimum?: number;
  @Input() label?: string;

  get state(): MeterState {
    return computeMeterState({
      value: this.value,
      min: this.min,
      max: this.max,
      low: this.low,
      high: this.high,
      optimum: this.optimum,
    });
  }
}

export interface AngularToolbarItem {
  id: string;
  label: string;
  disabled?: boolean;
}

@Component({
  selector: 'mk-toolbar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="toolbar"
      data-scope="toolbar"
      data-part="root"
      [attr.data-orientation]="ctrl.snapshot().orientation"
      [attr.dir]="ctrl.snapshot().direction"
      [attr.aria-orientation]="ctrl.snapshot().orientation"
      [attr.aria-label]="ariaLabel"
      style="display: inline-flex; gap: 6px;"
      [style.flex-direction]="ctrl.snapshot().orientation === 'vertical' ? 'column' : 'row'"
    >
      @for (item of ctrl.snapshot().items; track item.id) {
        <button
          type="button"
          data-part="item"
          [disabled]="item.disabled"
          [attr.tabindex]="item.tabIndex"
          [attr.aria-pressed]="toggleMode !== 'none' ? item.pressed : null"
          (focus)="ctrl.send({ type: 'FOCUS', id: item.id })"
          (click)="onItemClick(item.id)"
          (keydown)="onKeydown($event)"
        >
          {{ labelFor(item.id) }}
        </button>
      }
    </div>
  `,
})
export class MkToolbarComponent implements OnDestroy {
  private _items: AngularToolbarItem[] = [];
  @Input() set items(value: AngularToolbarItem[]) {
    this._items = value;
    this.ctrl.patchProps({ items: value });
  }
  get items(): AngularToolbarItem[] {
    return this._items;
  }

  @Input() set orientation(value: ToolbarOrientation) {
    this.ctrl.patchProps({ orientation: value });
  }
  @Input() set direction(value: 'ltr' | 'rtl') {
    this.ctrl.patchProps({ direction: value });
  }
  @Input() set loop(value: boolean) {
    this.ctrl.patchProps({ loop: value });
  }

  private _toggleMode: ToolbarToggleMode = 'none';
  @Input() set toggleMode(value: ToolbarToggleMode) {
    this._toggleMode = value;
    this.ctrl.patchProps({ toggleMode: value });
  }
  get toggleMode(): ToolbarToggleMode {
    return this._toggleMode;
  }

  @Input() ariaLabel = 'Toolbar';
  @Output() itemAction = new EventEmitter<string>();
  @Output() pressedChange = new EventEmitter<string[]>();

  readonly ctrl = createMachineSignal(
    createToolbarMachine({
      items: [],
      onPressedChange: (ids) => this.pressedChange.emit(ids),
    })
  );

  labelFor(id: string): string {
    return this._items.find((item) => item.id === id)?.label ?? id;
  }

  onItemClick(id: string): void {
    if (this._toggleMode !== 'none') {
      this.ctrl.send({ type: 'TOGGLE', id });
    }
    this.itemAction.emit(id);
  }

  onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    if (
      event.key === 'ArrowRight' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.preventDefault();
      this.ctrl.send({ type: 'KEY', key: event.key });
    }
  }

  ngOnDestroy(): void {
    this.ctrl.destroy();
  }
}
