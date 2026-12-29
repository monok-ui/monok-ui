import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import { createCountdownButtonMachine } from '@monok-ui/core';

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
