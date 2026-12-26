import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import { createStepperNavMachine, type StepperNavItem } from '@monok-ui/core';

@Component({
  selector: 'mk-deeplink-preview-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span data-scope="deeplink-badge" data-part="root" [attr.data-valid]="isValid ? 'true' : 'false'">
      {{ label }}
    </span>
  `,
})
export class MkDeepLinkPreviewBadgeComponent {
  @Input() scheme = '';
  @Input() path = '/';
  @Input() isValid = true;
  @Input() rejectionReason = '';

  get label(): string {
    return this.isValid ? `${this.scheme}://${this.path}` : `Blocked (${this.rejectionReason || 'invalid'})`;
  }
}

@Component({
  selector: 'mk-stepper-nav-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav aria-label="Steps" data-scope="stepper-nav" data-part="root">
      @for (step of steps; track step.id; let i = $index) {
        <button
          type="button"
          data-part="step"
          [disabled]="step.disabled"
          [attr.aria-current]="snapshot.currentIndex === i ? 'step' : null"
          (click)="goTo(i)"
        >
          {{ step.label }}
        </button>
      }
    </nav>
  `,
})
export class MkStepperNavBarComponent implements OnDestroy {
  @Input() steps: readonly StepperNavItem[] = [];
  @Output() stepSelected = new EventEmitter<{ index: number; id: string }>();

  private readonly machine = createStepperNavMachine({
    steps: [],
    onStepChange: (index, id) => this.stepSelected.emit({ index, id }),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  goTo(index: number): void {
    this.machine.send({ type: 'GO_TO', index });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
