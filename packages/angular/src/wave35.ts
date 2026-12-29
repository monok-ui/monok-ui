import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { computeProgressCircle, type ProgressCircleGeometry } from '@monok-ui/core';

@Component({
  selector: 'mk-progress-circle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      role="progressbar"
      [attr.aria-label]="ariaLabel"
      [attr.aria-valuemin]="geom.min"
      [attr.aria-valuemax]="geom.max"
      [attr.aria-valuenow]="geom.valueNow ?? null"
      data-scope="progress-circle"
      data-part="root"
      [attr.data-indeterminate]="geom.indeterminate ? 'true' : null"
      [attr.width]="sizePx"
      [attr.height]="sizePx"
      [attr.viewBox]="'0 0 ' + sizePx + ' ' + sizePx"
    >
      <circle data-part="track" [attr.cx]="geom.center" [attr.cy]="geom.center" [attr.r]="geom.radius" fill="none" [attr.stroke-width]="strokeWidthPx"></circle>
      <circle
        data-part="range"
        [attr.cx]="geom.center"
        [attr.cy]="geom.center"
        [attr.r]="geom.radius"
        fill="none"
        [attr.stroke-width]="strokeWidthPx"
        [attr.stroke-dasharray]="geom.circumference"
        [attr.stroke-dashoffset]="geom.strokeDashoffset"
        stroke-linecap="round"
        [attr.transform]="'rotate(-90 ' + geom.center + ' ' + geom.center + ')'"
      ></circle>
    </svg>
  `,
})
export class MkProgressCircleComponent {
  @Input() value: number | null = null;
  @Input() min = 0;
  @Input() max = 100;
  @Input() sizePx = 40;
  @Input() strokeWidthPx = 4;
  @Input() ariaLabel = 'Progress';

  get geom(): ProgressCircleGeometry {
    return computeProgressCircle({
      value: this.value,
      min: this.min,
      max: this.max,
      sizePx: this.sizePx,
      strokeWidthPx: this.strokeWidthPx,
    });
  }
}
