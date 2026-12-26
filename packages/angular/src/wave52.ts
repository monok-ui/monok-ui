import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import { createActionBarMachine } from '@monok-ui/core';

@Component({
  selector: 'mk-selection-action-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (snapshot.open) {
      <div role="toolbar" data-scope="action-bar" data-part="root">
        <span data-part="count">{{ snapshot.selectedCount }} selected</span>
        <button type="button" data-part="clear" (click)="clear()">Clear</button>
      </div>
    }
  `,
})
export class MkSelectionActionBarComponent implements OnDestroy {
  @Input() set selectedCount(v: number) {
    this.machine.send({ type: 'SET_COUNT', count: v });
  }
  @Output() cleared = new EventEmitter<void>();

  private readonly machine = createActionBarMachine({
    selectedCount: 0,
    onClear: () => this.cleared.emit(),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  clear(): void {
    this.machine.send({ type: 'CLEAR' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-a11y-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="a11y-badge" data-part="root">{{ label }}</span>`,
})
export class MkA11yStatusBadgeComponent {
  @Input() reduceMotionEnabled = false;
  @Input() screenReaderEnabled = false;
  @Input() prefersLargeText = false;

  get label(): string {
    const flags: string[] = [];
    if (this.screenReaderEnabled) flags.push('Screen Reader');
    if (this.reduceMotionEnabled) flags.push('Reduced Motion');
    if (this.prefersLargeText) flags.push('Large Text');
    return flags.length > 0 ? flags.join(' · ') : 'Default A11y';
  }
}
