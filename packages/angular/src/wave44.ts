import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createConfirmQueueMachine,
  createStepperFormMachine,
  type ConfirmQueueItem,
  type StepperFormStep,
} from '@monok-ui/core';

@Component({
  selector: 'mk-confirm-queue-host',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (snapshot.active; as active) {
      <div role="alertdialog" aria-modal="true" data-scope="confirm-queue" data-part="root">
        <h3 data-part="title">{{ active.title }}</h3>
        <div data-part="actions">
          <button type="button" data-part="cancel" (click)="cancel()">{{ active.cancelLabel || 'Cancel' }}</button>
          <button type="button" data-part="confirm" (click)="confirm()">{{ active.confirmLabel || 'Confirm' }}</button>
        </div>
      </div>
    }
  `,
})
export class MkConfirmQueueHostComponent implements OnDestroy {
  @Output() resolved = new EventEmitter<{ id: string; confirmed: boolean }>();

  private readonly machine = createConfirmQueueMachine({
    onResolve: (id, confirmed) => this.resolved.emit({ id, confirmed }),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  enqueue(item: ConfirmQueueItem): void {
    this.machine.send({ type: 'ENQUEUE', item });
  }

  confirm(): void {
    this.machine.send({ type: 'CONFIRM' });
  }

  cancel(): void {
    this.machine.send({ type: 'CANCEL' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-stepper-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section data-scope="stepper-form" data-part="root">
      <ol data-part="steps">
        @for (step of snapshot.steps; track step.id; let idx = $index) {
          <li data-part="step">
            <button type="button" (click)="goTo(idx)">{{ step.title }}</button>
          </li>
        }
      </ol>
      <div data-part="footer">
        <button type="button" [disabled]="!snapshot.canPrev" (click)="prev()">Back</button>
        <button type="button" [disabled]="!snapshot.canNext" (click)="next()">Next</button>
      </div>
    </section>
  `,
})
export class MkStepperFormComponent implements OnDestroy {
  @Input() set steps(v: StepperFormStep[]) {
    this.machine.patchProps({ steps: v });
  }
  @Output() stepChange = new EventEmitter<{ index: number; stepId: string }>();
  @Output() completed = new EventEmitter<void>();

  private readonly machine = createStepperFormMachine({
    steps: [],
    onStepChange: (index, stepId) => this.stepChange.emit({ index, stepId }),
    onComplete: () => this.completed.emit(),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  prev(): void {
    this.machine.send({ type: 'PREV' });
  }

  next(): void {
    this.machine.send({ type: 'NEXT' });
  }

  goTo(index: number): void {
    this.machine.send({ type: 'GO_TO', index });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
