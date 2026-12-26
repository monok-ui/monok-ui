import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createDisclosureGroupMachine,
  createInlineConfirmMachine,
} from '@monok-ui/core';

@Component({
  selector: 'mk-disclosure-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div data-scope="disclosure-group" data-part="root">
      @for (section of sections; track section.id) {
        <div data-part="item" [attr.data-expanded]="snapshot.expandedIds.includes(section.id) ? 'true' : 'false'">
          <button
            type="button"
            data-part="trigger"
            [disabled]="snapshot.disabled"
            [attr.aria-expanded]="snapshot.expandedIds.includes(section.id)"
            (click)="toggle(section.id)"
          >
            {{ section.title }}
          </button>
          @if (snapshot.expandedIds.includes(section.id)) {
            <div data-part="panel">{{ section.content }}</div>
          }
        </div>
      }
    </div>
  `,
})
export class MkDisclosureGroupComponent implements OnDestroy {
  @Input() set sections(v: Array<{ id: string; title: string; content: string }>) {
    this._sections = v;
    this.machine.patchProps({ itemIds: v.map((s) => s.id) });
  }
  get sections() {
    return this._sections;
  }
  private _sections: Array<{ id: string; title: string; content: string }> = [];

  @Input() set allowsMultipleExpanded(v: boolean) {
    this.machine.patchProps({ allowsMultipleExpanded: v });
  }
  @Output() expandedChange = new EventEmitter<string[]>();

  private readonly machine = createDisclosureGroupMachine({
    itemIds: [],
    allowsMultipleExpanded: true,
    onExpandedChange: (ids) => this.expandedChange.emit(ids),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  toggle(id: string): void {
    this.machine.send({ type: 'TOGGLE', id });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-inline-confirm',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      data-scope="inline-confirm"
      data-part="root"
      [attr.data-phase]="snapshot.phase"
      aria-live="polite"
      [disabled]="snapshot.disabled || snapshot.phase === 'confirmed'"
      (click)="press()"
    >
      {{ snapshot.phase === 'armed' ? armedLabel : (snapshot.phase === 'confirmed' ? confirmedLabel : idleLabel) }}
    </button>
  `,
})
export class MkInlineConfirmComponent implements OnDestroy {
  @Input() idleLabel = 'Delete';
  @Input() armedLabel = 'Click again to confirm';
  @Input() confirmedLabel = 'Deleted';
  @Input() set disabled(v: boolean) {
    this.machine.patchProps({ disabled: v });
  }
  @Output() confirmed = new EventEmitter<void>();

  private readonly machine = createInlineConfirmMachine({
    onConfirm: () => this.confirmed.emit(),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  press(): void {
    this.machine.send({ type: 'PRESS' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
