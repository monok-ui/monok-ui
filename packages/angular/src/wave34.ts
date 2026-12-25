import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createMenubarMachine,
  createRangeSliderMachine,
  type MenubarTriggerSpec,
  type RangeThumb,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';

@Component({
  selector: 'mk-range-slider',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="group"
      [attr.aria-label]="ariaLabel"
      data-scope="range-slider"
      data-part="root"
      [attr.data-disabled]="snapshot.disabled ? 'true' : null"
    >
      <div data-part="track">
        <div
          data-part="range"
          [style.inset-inline-start.%]="snapshot.startRatio * 100"
          [style.inline-size.%]="(snapshot.endRatio - snapshot.startRatio) * 100"
        ></div>
        <div
          role="slider"
          data-part="thumb"
          data-thumb="start"
          [attr.aria-label]="startLabel"
          [attr.aria-valuemin]="snapshot.min"
          [attr.aria-valuemax]="snapshot.end"
          [attr.aria-valuenow]="snapshot.start"
          [attr.tabindex]="snapshot.disabled ? -1 : 0"
          [style.inset-inline-start.%]="snapshot.startRatio * 100"
          (focus)="focusThumb('start')"
          (keydown)="onKey('start', $event)"
        ></div>
        <div
          role="slider"
          data-part="thumb"
          data-thumb="end"
          [attr.aria-label]="endLabel"
          [attr.aria-valuemin]="snapshot.start"
          [attr.aria-valuemax]="snapshot.max"
          [attr.aria-valuenow]="snapshot.end"
          [attr.tabindex]="snapshot.disabled ? -1 : 0"
          [style.inset-inline-start.%]="snapshot.endRatio * 100"
          (focus)="focusThumb('end')"
          (keydown)="onKey('end', $event)"
        ></div>
      </div>
    </div>
  `,
})
export class MkRangeSliderComponent implements OnDestroy {
  @Input() ariaLabel = 'Range';
  @Input() startLabel = 'Minimum';
  @Input() endLabel = 'Maximum';
  @Input() set min(v: number) {
    this.machine.patchProps({ min: v });
  }
  @Input() set max(v: number) {
    this.machine.patchProps({ max: v });
  }
  @Input() set step(v: number) {
    this.machine.patchProps({ step: v });
  }
  @Input() set minDistance(v: number) {
    this.machine.patchProps({ minDistance: v });
  }
  @Input() set direction(v: 'ltr' | 'rtl') {
    this.machine.patchProps({ direction: v });
  }
  @Input() set disabled(v: boolean) {
    this.machine.patchProps({ disabled: v });
  }
  @Output() valueChange = new EventEmitter<[number, number]>();

  private readonly machine = createRangeSliderMachine({
    defaultValue: [20, 80],
    onValueChange: (val) => this.valueChange.emit(val),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  focusThumb(thumb: RangeThumb): void {
    this.machine.send({ type: 'FOCUS_THUMB', thumb });
  }

  onKey(thumb: RangeThumb, event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    if (
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'PageUp' ||
      event.key === 'PageDown' ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.preventDefault();
      this.machine.send({ type: 'KEY', thumb, key: event.key });
    }
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-menubar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="menubar" [attr.aria-label]="ariaLabel" data-scope="menubar" data-part="root">
      @for (menu of menusValue; track menu.id) {
        <div data-part="menu-group">
          <button
            type="button"
            role="menuitem"
            aria-haspopup="menu"
            [attr.aria-expanded]="snapshot.openMenuId === menu.id"
            [disabled]="menu.disabled ?? false"
            [attr.tabindex]="menu.disabled ? -1 : snapshot.focusedMenuId === menu.id ? 0 : -1"
            data-part="trigger"
            [attr.data-open]="snapshot.openMenuId === menu.id ? 'true' : null"
            (focus)="focusMenu(menu.id)"
            (click)="toggleMenu(menu.id)"
            (keydown)="onKey($event)"
          >
            {{ menu.label }}
          </button>
          @if (snapshot.openMenuId === menu.id) {
            <div role="menu" data-part="popup" [attr.aria-label]="menu.label">
              @for (item of menu.items; track item.id) {
                <button
                  type="button"
                  role="menuitem"
                  [disabled]="item.disabled ?? false"
                  data-part="item"
                  [attr.data-highlighted]="snapshot.focusedItemId === item.id ? 'true' : null"
                  (click)="selectItem(menu.id, item.id)"
                  (keydown)="onKey($event)"
                >
                  {{ item.label }}
                </button>
              }
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class MkMenubarComponent implements OnDestroy {
  @Input() ariaLabel = 'Application menu';
  menusValue: MenubarTriggerSpec[] = [];
  @Input() set menus(v: MenubarTriggerSpec[]) {
    this.menusValue = v;
    this.machine.patchProps({ menus: v });
  }
  @Input() set direction(v: 'ltr' | 'rtl') {
    this.machine.patchProps({ direction: v });
  }
  @Output() itemSelect = new EventEmitter<{ menuId: string; itemId: string }>();

  private readonly machine = createMenubarMachine({
    menus: [],
    onSelect: (menuId, itemId) => this.itemSelect.emit({ menuId, itemId }),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  focusMenu(menuId: string): void {
    this.machine.send({ type: 'FOCUS_MENU', menuId });
  }

  toggleMenu(menuId: string): void {
    if (this.snapshot.openMenuId === menuId) {
      this.machine.send({ type: 'CLOSE_ALL' });
    } else {
      this.machine.send({ type: 'OPEN_MENU', menuId });
    }
  }

  selectItem(menuId: string, itemId: string): void {
    this.machine.send({ type: 'SELECT_ITEM', menuId, itemId });
  }

  onKey(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    event.preventDefault();
    this.machine.send({ type: 'KEY', key: event.key });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
