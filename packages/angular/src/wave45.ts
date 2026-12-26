import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  type OnDestroy,
  Output,
} from '@angular/core';
import {
  createColorAreaMachine,
  createMarqueeMachine,
  type ColorAreaPoint,
} from '@monok-ui/core';
import { isImeComposing } from '@monok-ui/dom';

@Component({
  selector: 'mk-marquee',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      data-scope="marquee"
      data-part="root"
      [attr.data-state]="snapshot.isEffectivelyRunning ? 'running' : 'paused'"
      (mouseenter)="hoverEnter()"
      (mouseleave)="hoverLeave()"
    >
      <div data-part="track"><ng-content></ng-content></div>
      <button type="button" data-part="toggle" [attr.aria-pressed]="snapshot.isPaused" (click)="toggle()">
        {{ snapshot.isPaused ? 'Play' : 'Pause' }}
      </button>
    </div>
  `,
})
export class MkMarqueeComponent implements OnDestroy {
  @Input() set reducedMotion(v: boolean) {
    this.machine.send({ type: 'SET_REDUCED_MOTION', reducedMotion: v });
  }
  @Output() pauseChange = new EventEmitter<boolean>();

  private readonly machine = createMarqueeMachine({
    onPauseChange: (paused) => this.pauseChange.emit(paused),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  toggle(): void {
    this.machine.send({ type: 'TOGGLE' });
  }

  hoverEnter(): void {
    this.machine.send({ type: 'HOVER_ENTER' });
  }

  hoverLeave(): void {
    this.machine.send({ type: 'HOVER_LEAVE' });
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

@Component({
  selector: 'mk-color-area',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div data-scope="color-area" data-part="root" [attr.dir]="snapshot.dir">
      <div
        role="slider"
        data-part="thumb"
        [attr.tabindex]="snapshot.disabled ? -1 : 0"
        [attr.aria-valuemin]="0"
        [attr.aria-valuemax]="100"
        [attr.aria-valuenow]="percentX"
        [style.inset-inline-start.%]="snapshot.x * 100"
        [style.inset-block-end.%]="snapshot.y * 100"
        (keydown)="onKeydown($event)"
      ></div>
    </div>
  `,
})
export class MkColorAreaComponent implements OnDestroy {
  @Input() set dir(v: 'ltr' | 'rtl') {
    this.machine.patchProps({ dir: v });
  }
  @Input() set disabled(v: boolean) {
    this.machine.patchProps({ disabled: v });
  }
  @Output() valueChange = new EventEmitter<ColorAreaPoint>();

  private readonly machine = createColorAreaMachine({
    onChange: (pt) => this.valueChange.emit(pt),
  });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  get percentX(): number {
    return Math.round(this.snapshot.x * 100);
  }

  onKeydown(event: KeyboardEvent): void {
    if (isImeComposing(event)) return;
    const key = event.key;
    if (
      key === 'ArrowLeft' ||
      key === 'ArrowRight' ||
      key === 'ArrowUp' ||
      key === 'ArrowDown' ||
      key === 'Home' ||
      key === 'End'
    ) {
      event.preventDefault();
      this.machine.send({ type: 'KEY', key, shiftKey: event.shiftKey });
    }
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}
