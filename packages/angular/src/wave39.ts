import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createShortcutRecorderMachine,
  createStopwatchMachine,
  type StopwatchLap,
} from '@monok-ui/core';

@Component({
  selector: 'mk-stopwatch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      [attr.aria-label]="ariaLabel"
      data-scope="stopwatch"
      data-part="root"
      [attr.data-running]="snapshot.running ? 'true' : 'false'"
    >
      <output data-part="display">{{ snapshot.formatted }}</output>
      <div data-part="controls">
        <button type="button" data-part="toggle" (click)="toggle()">
          {{ snapshot.running ? 'Pause' : 'Start' }}
        </button>
        <button type="button" data-part="lap" (click)="lap()">Lap</button>
        <button type="button" data-part="reset" (click)="reset()">Reset</button>
      </div>
    </section>
  `,
})
export class MkStopwatchComponent implements OnDestroy {
  @Input() ariaLabel = 'Stopwatch';
  @Output() lapRecorded = new EventEmitter<StopwatchLap>();

  private readonly machine = createStopwatchMachine({
    onLap: (lap) => this.lapRecorded.emit(lap),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  toggle(): void {
    this.machine.send({ type: 'TOGGLE' });
  }

  lap(): void {
    this.machine.send({ type: 'LAP' });
  }

  reset(): void {
    this.machine.send({ type: 'RESET' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-shortcut-recorder',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div data-scope="shortcut-recorder" data-part="root">
      <span data-part="label">{{ label }}</span>
      <button
        type="button"
        data-part="trigger"
        [disabled]="snapshot.disabled"
        [attr.aria-pressed]="snapshot.recording"
        (click)="toggleRecording()"
        (keydown)="onKeyDown($event)"
      >
        {{ snapshot.recording ? 'Recording...' : (snapshot.displayLabel || placeholder) }}
      </button>
      @if (snapshot.conflict) {
        <span role="alert" data-part="conflict">Conflict: {{ snapshot.conflict }}</span>
      }
    </div>
  `,
})
export class MkShortcutRecorderComponent implements OnDestroy {
  @Input() label = 'Keyboard shortcut';
  @Input() placeholder = 'Press shortcut...';
  @Input() set reservedBindings(v: string[]) {
    this.machine.patchProps({ reservedBindings: v });
  }
  @Input() set platform(v: 'mac' | 'other') {
    this.machine.patchProps({ platform: v });
  }
  @Input() set disabled(v: boolean) {
    this.machine.patchProps({ disabled: v });
  }
  @Output() bindingChange = new EventEmitter<string | null>();
  @Output() conflict = new EventEmitter<string>();

  private readonly machine = createShortcutRecorderMachine({
    onBindingChange: (b) => this.bindingChange.emit(b),
    onConflict: (c) => this.conflict.emit(c),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  toggleRecording(): void {
    this.machine.send({
      type: this.snapshot.recording ? 'STOP_RECORDING' : 'START_RECORDING',
    });
  }

  onKeyDown(event: KeyboardEvent): void {
    if (!this.snapshot.recording) return;
    event.preventDefault();
    this.machine.send({
      type: 'KEY_DOWN',
      key: event.key,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      shiftKey: event.shiftKey,
      altKey: event.altKey,
      isComposing: event.isComposing,
      keyCode: event.keyCode,
    });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
