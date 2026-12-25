import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createColorSwatchPickerMachine,
  createNavigationRailMachine,
  createSearchFieldMachine,
  type ColorSwatchItem,
  type NavigationLayoutMode,
  type NavigationRailItem,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';

@Component({
  selector: 'mk-search-field',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      data-scope="search-field"
      data-part="root"
      [attr.data-has-value]="snapshot.hasValue ? 'true' : null"
      [attr.data-disabled]="snapshot.disabled ? 'true' : null"
    >
      <input
        type="search"
        data-part="input"
        [value]="snapshot.value"
        [placeholder]="placeholder"
        [attr.aria-label]="ariaLabel"
        [disabled]="snapshot.disabled"
        [readOnly]="snapshot.readOnly"
        (input)="onInput($event)"
        (keydown)="onKeydown($event)"
      />
      @if (snapshot.showClear) {
        <button type="button" data-part="clear" [attr.aria-label]="clearLabel" (click)="clear()">×</button>
      }
    </div>
  `,
})
export class MkSearchFieldComponent implements OnDestroy {
  @Input() placeholder = 'Search…';
  @Input() ariaLabel = 'Search';
  @Input() clearLabel = 'Clear search';
  @Input() set disabled(v: boolean) {
    this.machine.patchProps({ disabled: v });
  }
  @Input() set readOnly(v: boolean) {
    this.machine.patchProps({ readOnly: v });
  }
  @Output() valueChange = new EventEmitter<string>();
  @Output() submitQuery = new EventEmitter<string>();
  @Output() cleared = new EventEmitter<void>();

  private readonly machine = createSearchFieldMachine({
    onValueChange: (val) => this.valueChange.emit(val),
    onSubmit: (val) => this.submitQuery.emit(val),
    onClear: () => this.cleared.emit(),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.machine.send({ type: 'CHANGE', value: val });
  }

  onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    if (event.key === 'Escape' && this.snapshot.hasValue) {
      event.preventDefault();
      this.machine.send({ type: 'KEY', key: 'Escape', isComposing: false });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      this.machine.send({ type: 'KEY', key: 'Enter', isComposing: false });
    }
  }

  clear(): void {
    this.machine.send({ type: 'CLEAR' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-color-swatch-picker',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="radiogroup" [attr.aria-label]="ariaLabel" data-scope="color-swatch-picker" data-part="root">
      @for (item of snapshot.items; track item.value; let i = $index) {
        <button
          type="button"
          role="radio"
          data-part="swatch"
          [attr.aria-label]="item.label + ' (' + item.value + ')'"
          [attr.aria-checked]="item.selected"
          [attr.data-value]="item.value"
          [attr.data-selected]="item.selected ? 'true' : null"
          [disabled]="item.disabled"
          [attr.tabindex]="item.disabled ? -1 : item.focused ? 0 : -1"
          [style.background-color]="item.value"
          [style.color]="item.textColor"
          (focus)="focusIndex(i)"
          (click)="selectIndex(i)"
          (keydown)="onKeydown($event)"
        >
          {{ item.selected ? '✓' : '' }}
        </button>
      }
    </div>
  `,
})
export class MkColorSwatchPickerComponent implements OnDestroy {
  @Input() ariaLabel = 'Choose color';
  @Input() set swatches(v: ColorSwatchItem[]) {
    this.machine.patchProps({ swatches: v });
  }
  @Input() set columns(v: number) {
    this.machine.patchProps({ columns: v });
  }
  @Input() set direction(v: 'ltr' | 'rtl') {
    this.machine.patchProps({ direction: v });
  }
  @Input() set disabled(v: boolean) {
    this.machine.patchProps({ disabled: v });
  }
  @Output() valueChange = new EventEmitter<{ hex: string; item: ColorSwatchItem }>();

  private readonly machine = createColorSwatchPickerMachine({
    swatches: [],
    onValueChange: (hex, item) => this.valueChange.emit({ hex, item }),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  focusIndex(index: number): void {
    this.machine.send({ type: 'FOCUS_INDEX', index });
  }

  selectIndex(index: number): void {
    this.machine.send({ type: 'SELECT_INDEX', index });
  }

  onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    if (
      event.key === 'ArrowRight' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'Home' ||
      event.key === 'End' ||
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault();
      this.machine.send({ type: 'KEY', key: event.key });
    }
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-navigation-rail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav
      [attr.aria-label]="ariaLabel"
      data-scope="navigation-rail"
      data-part="root"
      [attr.data-mode]="snapshot.mode"
      [attr.data-bottom-bar]="snapshot.isBottomBar ? 'true' : null"
    >
      @if (!snapshot.isBottomBar) {
        <button type="button" data-part="toggle" [attr.aria-expanded]="snapshot.mode === 'expanded'" (click)="toggle()">
          {{ snapshot.mode === 'expanded' ? '«' : '»' }}
        </button>
      }
      @for (item of itemsValue; track item.id) {
        <button
          type="button"
          data-part="item"
          [attr.data-active]="snapshot.activeId === item.id ? 'true' : null"
          [attr.aria-current]="snapshot.activeId === item.id ? 'page' : null"
          [attr.aria-label]="item.label"
          [disabled]="item.disabled ?? false"
          [attr.tabindex]="item.disabled ? -1 : snapshot.focusedId === item.id ? 0 : -1"
          (click)="select(item.id)"
          (keydown)="onKeydown($event)"
        >
          {{ snapshot.showLabels ? item.label : item.label.slice(0, 1).toUpperCase() }}
        </button>
      }
    </nav>
  `,
})
export class MkNavigationRailComponent implements OnDestroy {
  @Input() ariaLabel = 'Primary navigation';
  itemsValue: NavigationRailItem[] = [];
  @Input() set items(v: NavigationRailItem[]) {
    this.itemsValue = v;
    this.machine.patchProps({ items: v });
  }
  @Input() set viewportWidthPx(v: number) {
    this.machine.send({ type: 'SET_VIEWPORT', widthPx: v });
  }
  @Output() activeChange = new EventEmitter<string>();
  @Output() modeChange = new EventEmitter<NavigationLayoutMode>();

  private readonly machine = createNavigationRailMachine({
    items: [],
    onActiveChange: (id) => this.activeChange.emit(id),
    onModeChange: (mode) => this.modeChange.emit(mode),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  select(id: string): void {
    this.machine.send({ type: 'SELECT', id });
  }

  toggle(): void {
    this.machine.send({ type: 'TOGGLE_EXPANDED' });
  }

  onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    if (
      event.key === 'ArrowDown' ||
      event.key === 'ArrowUp' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'Home' ||
      event.key === 'End' ||
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault();
      this.machine.send({ type: 'KEY', key: event.key });
    }
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
