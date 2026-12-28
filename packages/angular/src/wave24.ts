import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { computeMeterState, type MeterState } from '@monok-ui/core';

@Component({
  selector: 'mk-meter',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      role="meter"
      data-scope="meter"
      data-part="root"
      [attr.data-status]="state.status"
      [attr.aria-label]="label"
      [attr.aria-valuemin]="state.min"
      [attr.aria-valuemax]="state.max"
      [attr.aria-valuenow]="state.value"
      [attr.aria-valuetext]="state.percent + '% (' + state.status + ')'"
    >
      <div
        data-part="track"
        style="inline-size: 100%; block-size: 8px; border-radius: 999px; overflow: hidden;"
      >
        <div
          data-part="indicator"
          [attr.data-status]="state.status"
          [style.inline-size.%]="state.percent"
          style="block-size: 100%; border-radius: 999px;"
        ></div>
      </div>
    </div>
  `,
})
export class MkMeterComponent {
  @Input() value = 0;
  @Input() min = 0;
  @Input() max = 1;
  @Input() low?: number;
  @Input() high?: number;
  @Input() optimum?: number;
  @Input() label?: string;

  get state(): MeterState {
    return computeMeterState({
      value: this.value,
      min: this.min,
      max: this.max,
      low: this.low,
      high: this.high,
      optimum: this.optimum,
    });
  }
}

