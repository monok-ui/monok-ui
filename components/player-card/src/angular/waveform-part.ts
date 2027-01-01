import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import {
  WAVEFORM_KEY_STEPS,
  WAVEFORM_TOUCH_SLOP,
  buildWaveformPath,
  clampMediaValue,
} from '../shared/audio.js';
import { DEFAULT_PLAYER_CARD_LABELS, defaultFormatPlayerCardValueText } from '../shared/labels.js';

@Component({
  selector: 'mk-player-card-waveform',
  standalone: true,
  host: { style: 'display: block; inline-size: 100%', '[attr.aria-label]': 'null' },
  // monok-graphic: bars of the embedded waveform
  template: `
    <div
      dir="ltr"
      class="mk-player-card-waveform"
      [attr.data-disabled]="blocked ? '' : null"
      [attr.data-pressed]="pressed ? '' : null"
      [style.--mk-player-card-waveform-played]="playedPercent"
      (mousedown)="onMouseDown($event)"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerUp($event)"
      (pointercancel)="onPointerCancel($event)"
      (blur)="onBlur()"
      (keydown)="onKeyDown($event)"
    >
      <svg
        class="mk-player-card-waveform-bars"
        data-kind="rest"
        [attr.viewBox]="viewBox"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path [attr.d]="barsPath" vector-effect="non-scaling-stroke" />
      </svg>
      <svg
        class="mk-player-card-waveform-bars"
        data-kind="played"
        [attr.viewBox]="viewBox"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path [attr.d]="barsPath" vector-effect="non-scaling-stroke" />
      </svg>
      <input
        #inputEl
        class="mk-player-card-waveform-input"
        type="range"
        [min]="0"
        [max]="safeDuration"
        step="any"
        [value]="safePosition"
        [disabled]="blocked"
        [attr.aria-label]="ariaLabel"
        [attr.aria-valuetext]="valueText"
        (input)="onRangeInput($event)"
      />
      <span class="mk-player-card-waveform-ring" aria-hidden="true"></span>
    </div>
  `,
})
export class WaveformPart {
  @Input({ required: true }) peaks: readonly number[] = [];
  @Input({ required: true }) value = 0;
  @Input({ required: true }) duration = 0;
  @Input() formatValueText: (value: number, duration: number) => string = defaultFormatPlayerCardValueText;
  @Input('aria-label') ariaLabel = DEFAULT_PLAYER_CARD_LABELS.seek;

  @Output() seek = new EventEmitter<number>();

  @ViewChild('inputEl') private inputRef?: ElementRef<HTMLInputElement>;

  protected pressed = false;
  private drag: { pointerId: number; x: number; y: number; from: number; seeking: boolean } | null = null;

  protected get safeDuration(): number {
    return Number.isFinite(this.duration) && this.duration > 0 ? this.duration : 0;
  }

  protected get safePosition(): number {
    return clampMediaValue(this.value, this.safeDuration);
  }

  protected get blocked(): boolean {
    return this.safeDuration === 0;
  }

  protected get playedPercent(): string {
    return `${this.safeDuration ? (this.safePosition / this.safeDuration) * 100 : 0}%`;
  }

  protected get viewBox(): string {
    return `0 0 ${Math.max(this.peaks.length, 1)} 100`;
  }

  protected get barsPath(): string {
    return buildWaveformPath(this.peaks);
  }

  protected get valueText(): string {
    return this.formatValueText(this.safePosition, this.safeDuration);
  }

  private seekFromEvent(event: PointerEvent): void {
    if (this.drag && !this.drag.seeking) {
      this.drag.seeking = true;
      this.pressed = true;
      this.inputRef?.nativeElement.focus({ preventScroll: true });
    }
    const el = event.currentTarget as HTMLElement | null;
    if (!el) return;
    const box = el.getBoundingClientRect();
    if (box.width > 0) {
      this.seek.emit(clampMediaValue((event.clientX - box.left) / box.width, 1) * this.safeDuration);
    }
  }

  protected onMouseDown(event: MouseEvent): void {
    event.preventDefault();
  }

  protected onPointerDown(event: PointerEvent): void {
    if (this.blocked || event.button !== 0 || !event.isPrimary) return;
    this.drag = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      from: this.safePosition,
      seeking: false,
    };
    if (event.pointerType === 'touch') return;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    this.seekFromEvent(event);
  }

  protected onPointerMove(event: PointerEvent): void {
    if (this.drag?.pointerId !== event.pointerId) return;
    if (this.blocked || event.buttons === 0) {
      this.drag = null;
      return;
    }
    if (!this.drag.seeking) {
      const sideways = Math.abs(event.clientX - this.drag.x);
      const upOrDown = Math.abs(event.clientY - this.drag.y);
      if (Math.max(sideways, upOrDown) < WAVEFORM_TOUCH_SLOP) return;
      if (upOrDown >= sideways) {
        this.drag = null;
        return;
      }
    }
    this.seekFromEvent(event);
  }

  protected onPointerUp(event: PointerEvent): void {
    if (this.drag?.pointerId !== event.pointerId) return;
    if (!this.blocked && !this.drag.seeking) this.seekFromEvent(event);
    this.drag = null;
  }

  protected onPointerCancel(event: PointerEvent): void {
    const start = this.drag;
    if (start?.pointerId !== event.pointerId) return;
    this.drag = null;
    if (start.seeking && !this.blocked) {
      this.seek.emit(clampMediaValue(start.from, this.safeDuration));
    }
  }

  protected onBlur(): void {
    this.pressed = false;
  }

  protected onKeyDown(event: KeyboardEvent): void {
    this.pressed = false;
    const steps = WAVEFORM_KEY_STEPS[event.key];
    if (steps === undefined || this.blocked) return;
    event.preventDefault();
    this.seek.emit(clampMediaValue(this.safePosition + steps * 5, this.safeDuration));
  }

  protected onRangeInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.seek.emit(clampMediaValue(Number(input.value), this.safeDuration));
  }
}
