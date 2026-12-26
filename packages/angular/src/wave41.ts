import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createIdleTimerMachine,
  createSplitButtonMachine,
} from '@monok-ui/core';

@Component({
  selector: 'mk-idle-banner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (snapshot.phase !== 'active') {
      <div
        [attr.role]="snapshot.phase === 'idle' ? 'alert' : 'status'"
        data-scope="idle-banner"
        data-part="root"
        [attr.data-phase]="snapshot.phase"
      >
        <span data-part="message">{{ warningTitle }}</span>
        <button type="button" data-part="resume" (click)="resume()">{{ staySignedInLabel }}</button>
      </div>
    }
  `,
})
export class MkIdleBannerComponent implements OnDestroy {
  @Input() warningTitle = 'Your session will expire soon';
  @Input() staySignedInLabel = 'Stay signed in';
  @Output() warning = new EventEmitter<void>();
  @Output() idle = new EventEmitter<void>();
  @Output() active = new EventEmitter<void>();

  private readonly machine = createIdleTimerMachine({
    onWarning: () => this.warning.emit(),
    onIdle: () => this.idle.emit(),
    onActive: () => this.active.emit(),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  resume(): void {
    this.machine.send({ type: 'ACTIVITY' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-split-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="group" data-scope="split-button" data-part="root">
      <button type="button" data-part="primary" [disabled]="snapshot.disabled" (click)="onPrimary()">
        {{ label }}
      </button>
      <button
        type="button"
        data-part="toggle"
        [disabled]="snapshot.disabled"
        [attr.aria-label]="menuLabel"
        aria-haspopup="menu"
        [attr.aria-expanded]="snapshot.open"
        (click)="toggleMenu()"
      >
        ▾
      </button>
    </div>
  `,
})
export class MkSplitButtonComponent implements OnDestroy {
  @Input() label = 'Save';
  @Input() menuLabel = 'More actions';
  @Input() set disabled(v: boolean) {
    this.machine.patchProps({ disabled: v });
  }
  @Output() primaryAction = new EventEmitter<void>();
  @Output() openChange = new EventEmitter<boolean>();

  private readonly machine = createSplitButtonMachine({
    onPrimaryAction: () => this.primaryAction.emit(),
    onOpenChange: (open) => this.openChange.emit(open),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  onPrimary(): void {
    this.machine.send({ type: 'PRIMARY_PRESS' });
  }

  toggleMenu(): void {
    this.machine.send({ type: 'TOGGLE_MENU' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
