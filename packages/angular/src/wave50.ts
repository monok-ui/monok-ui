import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createCopyFeedbackMachine,
  createStepsProgressMachine,
} from '@monok-ui/core';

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

@Component({
  selector: 'mk-steps-progress',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section data-scope="steps-progress" data-part="root">
      <div role="progressbar" aria-valuemin="0" aria-valuemax="100" [attr.aria-valuenow]="snapshot.percent">
        <span data-part="fill" [style.inline-size.%]="snapshot.percent"></span>
      </div>
      <span data-part="summary">{{ snapshot.step + 1 }} / {{ snapshot.count }}</span>
    </section>
  `,
})
export class MkStepsProgressComponent implements OnDestroy {
  @Input() set count(v: number) {
    this.machine.patchProps({ count: v });
  }
  @Output() stepChange = new EventEmitter<number>();

  private readonly machine = createStepsProgressMachine({
    count: 3,
    onStepChange: (s) => this.stepChange.emit(s),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
