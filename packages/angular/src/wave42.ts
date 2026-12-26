import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createCountdownButtonMachine,
  createUndoToastMachine,
} from '@monok-ui/core';

@Component({
  selector: 'mk-undo-toast',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (snapshot.active) {
      <div role="status" aria-live="polite" data-scope="undo-toast" data-part="root">
        <span data-part="label">{{ snapshot.active.label }}</span>
        <button type="button" data-part="undo" (click)="undoActive()">{{ undoLabel }}</button>
      </div>
    }
  `,
})
export class MkUndoToastComponent implements OnDestroy {
  @Input() undoLabel = 'Undo';
  @Output() commit = new EventEmitter<string>();
  @Output() undo = new EventEmitter<string>();

  private readonly machine = createUndoToastMachine({
    onCommit: (id) => this.commit.emit(id),
    onUndo: (id) => this.undo.emit(id),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  undoActive(): void {
    const id = this.snapshot.active?.id;
    if (id) this.machine.send({ type: 'UNDO', id });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-countdown-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      data-scope="countdown-button"
      data-part="root"
      [disabled]="snapshot.disabled"
      (click)="press()"
    >
      {{ snapshot.coolingDown ? 'Retry in ' + snapshot.remainingSeconds + 's' : idleLabel }}
    </button>
  `,
})
export class MkCountdownButtonComponent implements OnDestroy {
  @Input() idleLabel = 'Resend code';
  @Input() set cooldownSeconds(v: number) {
    this.machine.patchProps({ cooldownSeconds: v });
  }
  @Input() set disabled(v: boolean) {
    this.machine.patchProps({ disabled: v });
  }
  @Output() sent = new EventEmitter<void>();

  private readonly machine = createCountdownButtonMachine({
    onSend: () => this.sent.emit(),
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
