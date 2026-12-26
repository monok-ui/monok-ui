import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createAngleSliderMachine,
  createGridListMachine,
  type GridListItem,
  type GridListSelectionMode,
} from '@monok-ui/core';

@Component({
  selector: 'mk-angle-slider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div data-scope="angle-slider" data-part="root" [style.--mk-angle]="snapshot.angleCss">
      <div data-part="label">{{ label }}</div>
      <div data-part="control">
        <div
          role="slider"
          [attr.tabindex]="snapshot.disabled ? -1 : 0"
          [attr.aria-label]="label"
          [attr.aria-valuemin]="snapshot.min"
          [attr.aria-valuemax]="snapshot.max"
          [attr.aria-valuenow]="snapshot.value"
          [attr.aria-valuetext]="snapshot.value + '°'"
          data-part="thumb"
          (keydown)="onKeyDown($event)"
        ></div>
      </div>
      <output data-part="value">{{ snapshot.value }}°</output>
    </div>
  `,
})
export class MkAngleSliderComponent implements OnDestroy {
  @Input() label = 'Angle';
  @Input() set value(v: number | undefined) {
    this.machine.patchProps({ value: v });
  }
  @Input() set min(v: number) {
    this.machine.patchProps({ min: v });
  }
  @Input() set max(v: number) {
    this.machine.patchProps({ max: v });
  }
  @Input() set step(v: number) {
    this.machine.patchProps({ step: v });
  }
  @Input() set disabled(v: boolean) {
    this.machine.patchProps({ disabled: v });
  }
  @Output() valueChange = new EventEmitter<number>();

  private readonly machine = createAngleSliderMachine({
    onValueChange: (val) => this.valueChange.emit(val),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.isComposing || event.keyCode === 229) return;
    this.machine.send({ type: 'KEY_DOWN', key: event.key, shiftKey: event.shiftKey });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-grid-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="grid" [attr.aria-label]="ariaLabel" data-scope="grid-list" data-part="root">
      @for (item of snapshot.items; track item.id) {
        <div
          role="row"
          [attr.tabindex]="item.disabled || snapshot.disabled ? -1 : snapshot.focusedId === item.id ? 0 : -1"
          [attr.aria-selected]="snapshot.selectionMode === 'none' ? null : snapshot.selectedIds.includes(item.id)"
          data-part="item"
          [attr.data-selected]="snapshot.selectedIds.includes(item.id) ? 'true' : null"
          (click)="onItemClick(item.id)"
          (keydown)="onKeyDown($event)"
        >
          <div role="gridcell" data-part="cell">{{ item.textValue }}</div>
        </div>
      }
    </div>
  `,
})
export class MkGridListComponent implements OnDestroy {
  @Input() ariaLabel = 'Items';
  @Input() set items(v: GridListItem[]) {
    this.machine.send({ type: 'SET_ITEMS', items: v });
  }
  @Input() set selectionMode(v: GridListSelectionMode) {
    this.machine.patchProps({ selectionMode: v });
  }
  @Input() set disabled(v: boolean) {
    this.machine.patchProps({ disabled: v });
  }
  @Output() selectionChange = new EventEmitter<string[]>();
  @Output() activate = new EventEmitter<string>();

  private readonly machine = createGridListMachine({
    items: [],
    selectionMode: 'multiple',
    onSelectionChange: (ids) => this.selectionChange.emit(ids),
    onActivate: (id) => this.activate.emit(id),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  onItemClick(id: string): void {
    this.machine.send({ type: 'FOCUS_ITEM', id });
    this.machine.send({ type: 'TOGGLE_SELECT', id });
  }

  onKeyDown(event: KeyboardEvent): void {
    if (event.isComposing || event.keyCode === 229) return;
    this.machine.send({
      type: 'KEY_DOWN',
      key: event.key,
      shiftKey: event.shiftKey,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
    });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
