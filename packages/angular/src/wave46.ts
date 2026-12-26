import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createListboxMachine,
  createQrCardMachine,
  type ListboxOption,
  type ListboxSelectionMode,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';

@Component({
  selector: 'mk-listbox',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="listbox"
      tabindex="0"
      data-scope="listbox"
      data-part="root"
      [attr.aria-multiselectable]="snapshot.selectionMode === 'multiple' ? 'true' : null"
      (keydown)="onKeydown($event)"
    >
      @for (item of snapshot.items; track item.id) {
        <div
          role="option"
          data-part="option"
          [attr.aria-selected]="snapshot.selectedIds.includes(item.id)"
          (click)="toggle(item.id)"
        >
          {{ item.label }}
        </div>
      }
    </div>
  `,
})
export class MkListboxComponent implements OnDestroy {
  @Input() set items(v: ListboxOption[]) {
    this.machine.patchProps({ items: v });
  }
  @Input() set selectionMode(v: ListboxSelectionMode) {
    this.machine.patchProps({ selectionMode: v });
  }
  @Output() selectionChange = new EventEmitter<readonly string[]>();

  private readonly machine = createListboxMachine({
    items: [],
    onSelectionChange: (ids) => this.selectionChange.emit(ids),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  toggle(id: string): void {
    this.machine.send({ type: 'TOGGLE', id });
  }

  onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.machine.send({ type: 'MOVE', direction: 'next', shiftKey: event.shiftKey });
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.machine.send({ type: 'MOVE', direction: 'prev', shiftKey: event.shiftKey });
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.machine.send({ type: 'TOGGLE' });
    }
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-qr-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section data-scope="qr-card" data-part="root" [attr.data-status]="snapshot.status">
      <header data-part="header"><span data-part="title">{{ title }}</span></header>
      <div data-part="slot"><ng-content></ng-content></div>
      <div data-part="actions">
        <button type="button" data-part="boost" [attr.aria-pressed]="snapshot.brightnessBoosted" (click)="toggleBoost()">
          {{ snapshot.brightnessBoosted ? 'Restore Brightness' : 'Boost Brightness' }}
        </button>
        <button type="button" data-part="refresh" (click)="requestRefresh()">Refresh</button>
      </div>
    </section>
  `,
})
export class MkQrCardComponent implements OnDestroy {
  @Input() title = 'Verification Pass';
  @Input() set value(v: string) {
    this.machine.send({ type: 'SET_VALUE', value: v });
  }
  @Output() refreshRequested = new EventEmitter<void>();
  @Output() boostChange = new EventEmitter<boolean>();

  private readonly machine = createQrCardMachine({
    value: '',
    onRefresh: () => this.refreshRequested.emit(),
    onBoostChange: (b) => this.boostChange.emit(b),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  toggleBoost(): void {
    this.machine.send({ type: 'TOGGLE_BOOST' });
  }

  requestRefresh(): void {
    this.machine.send({ type: 'REQUEST_REFRESH' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
