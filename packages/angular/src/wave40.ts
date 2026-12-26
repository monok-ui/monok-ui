import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createFilterBuilderMachine,
  createFloatingPanelMachine,
  type FilterRule,
  type FloatingPanelStage,
} from '@monok-ui/core';

@Component({
  selector: 'mk-floating-panel',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (snapshot.open) {
      <section
        role="dialog"
        [attr.aria-label]="title"
        data-scope="floating-panel"
        data-part="root"
        [attr.data-stage]="snapshot.stage"
        [style.inset-inline-start.px]="snapshot.rect.x"
        [style.inset-block-start.px]="snapshot.rect.y"
        [style.inline-size.px]="snapshot.rect.width"
      >
        <header data-part="header">
          <h3 data-part="title">{{ title }}</h3>
          <div data-part="actions">
            @if (snapshot.stage !== 'default') {
              <button type="button" data-part="restore" (click)="restore()">Restore</button>
            } @else {
              <button type="button" data-part="minimize" (click)="minimize()">Minimize</button>
              <button type="button" data-part="maximize" (click)="maximize()">Maximize</button>
            }
            <button type="button" data-part="close" (click)="close()">Close</button>
          </div>
        </header>
        @if (snapshot.stage !== 'minimized') {
          <div data-part="body"><ng-content></ng-content></div>
        }
      </section>
    }
  `,
})
export class MkFloatingPanelComponent implements OnDestroy {
  @Input() title = 'Panel';
  @Output() stageChange = new EventEmitter<FloatingPanelStage>();
  @Output() openChange = new EventEmitter<boolean>();

  private readonly machine = createFloatingPanelMachine({
    onStageChange: (stage) => this.stageChange.emit(stage),
    onOpenChange: (open) => this.openChange.emit(open),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  minimize(): void {
    this.machine.send({ type: 'MINIMIZE' });
  }

  maximize(): void {
    this.machine.send({ type: 'MAXIMIZE' });
  }

  restore(): void {
    this.machine.send({ type: 'RESTORE' });
  }

  close(): void {
    this.machine.send({ type: 'CLOSE' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-filter-builder',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="group" [attr.aria-label]="ariaLabel" data-scope="filter-builder" data-part="root">
      <div data-part="chips">
        @for (rule of snapshot.rules; track rule.id) {
          <span data-part="chip">
            <span>{{ rule.field }} {{ rule.operator }} </span>
            <strong>{{ rule.value }}</strong>
            <button type="button" data-part="remove" (click)="removeRule(rule.id)">×</button>
          </span>
        }
      </div>
      @if (snapshot.canUndo) {
        <button type="button" data-part="undo" (click)="undo()">Undo</button>
      }
      @if (snapshot.count > 0) {
        <button type="button" data-part="clear" (click)="clear()">Clear all</button>
      }
    </div>
  `,
})
export class MkFilterBuilderComponent implements OnDestroy {
  @Input() ariaLabel = 'Active filters';
  @Input() set rules(list: FilterRule[]) {
    for (const rule of list) {
      this.machine.send({ type: 'ADD_RULE', rule });
    }
  }
  @Output() rulesChange = new EventEmitter<FilterRule[]>();

  private readonly machine = createFilterBuilderMachine({
    onRulesChange: (next) => this.rulesChange.emit(next),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  removeRule(id: string): void {
    this.machine.send({ type: 'REMOVE_RULE', id });
  }

  undo(): void {
    this.machine.send({ type: 'UNDO_REMOVE' });
  }

  clear(): void {
    this.machine.send({ type: 'CLEAR_ALL' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
