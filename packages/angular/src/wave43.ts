import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import { createInlineConfirmMachine } from '@monok-ui/core';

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
