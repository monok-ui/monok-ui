import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createInlineNoticeMachine,
  createUnifiedTimerMachine,
  type InlineNoticeTone,
} from '@monok-ui/core';

@Component({
  selector: 'mk-unified-timer',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="timer" data-scope="unified-timer" data-part="root" [attr.data-status]="snapshot.status">
      <span data-part="display">{{ snapshot.parts.formatted }}</span>
      <div data-part="controls">
        @if (snapshot.status === 'running') {
          <button type="button" (click)="pause()">Pause</button>
        } @else {
          <button type="button" (click)="startOrResume()">{{ snapshot.status === 'paused' ? 'Resume' : 'Start' }}</button>
        }
        <button type="button" (click)="reset()">Reset</button>
      </div>
    </div>
  `,
})
export class MkUnifiedTimerComponent implements OnDestroy {
  @Input() set countdown(v: boolean) {
    this.machine.patchProps({ countdown: v });
  }
  @Output() completed = new EventEmitter<void>();

  private readonly machine = createUnifiedTimerMachine({
    onComplete: () => this.completed.emit(),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  startOrResume(): void {
    this.machine.send({ type: this.snapshot.status === 'paused' ? 'RESUME' : 'START' });
  }

  pause(): void {
    this.machine.send({ type: 'PAUSE' });
  }

  reset(): void {
    this.machine.send({ type: 'RESET' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-inline-notice',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (snapshot.open) {
      <aside
        data-scope="inline-notice"
        data-part="root"
        [attr.role]="snapshot.tone === 'danger' ? 'alert' : 'status'"
        [attr.data-tone]="snapshot.tone"
        (mouseenter)="hoverEnter()"
        (mouseleave)="hoverLeave()"
      >
        <strong>{{ title }}</strong>
        <button type="button" (click)="acknowledge()">Got it</button>
      </aside>
    }
  `,
})
export class MkInlineNoticeComponent implements OnDestroy {
  @Input() title = '';
  @Input() set tone(v: InlineNoticeTone) {
    this.machine.patchProps({ tone: v });
  }
  @Output() dismissed = new EventEmitter<void>();
  @Output() acknowledged = new EventEmitter<void>();

  private readonly machine = createInlineNoticeMachine({
    onDismiss: () => this.dismissed.emit(),
    onAcknowledge: () => this.acknowledged.emit(),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  hoverEnter(): void {
    this.machine.send({ type: 'HOVER_ENTER' });
  }

  hoverLeave(): void {
    this.machine.send({ type: 'HOVER_LEAVE' });
  }

  acknowledge(): void {
    this.machine.send({ type: 'ACKNOWLEDGE' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
