import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import { createCopyFeedbackMachine } from '@monok-ui/core';

@Component({
  selector: 'mk-copy-feedback',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      data-scope="copy-feedback"
      data-part="root"
      [attr.data-status]="snapshot.status"
      (click)="triggerCopy()"
    >
      {{ snapshot.copied ? copiedLabel : idleLabel }}
    </button>
  `,
})
export class MkCopyFeedbackComponent implements OnDestroy {
  @Input() idleLabel = 'Copy';
  @Input() copiedLabel = 'Copied';
  @Input() set value(v: string) {
    this.machine.send({ type: 'SET_VALUE', value: v });
  }
  @Output() copiedValue = new EventEmitter<string>();

  private readonly machine = createCopyFeedbackMachine({
    value: '',
    onCopy: (v) => this.copiedValue.emit(v),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  triggerCopy(): void {
    this.machine.send({ type: 'COPY_SUCCESS' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
