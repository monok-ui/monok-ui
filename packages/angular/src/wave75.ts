import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { parseByteRangeHeader, resolveProgressLabel } from '@monok-ui/core';

@Component({
  selector: 'mk-progress-status-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div data-scope="progress-label" data-part="root" [attr.data-indeterminate]="snap.indeterminate ? 'true' : 'false'">
      <div data-scope="progress-label" data-part="header">
        <span data-scope="progress-label" data-part="label">{{ label }}</span>
        @if (snap.ariaValueText) {
          <span data-scope="progress-label" data-part="value">{{ snap.ariaValueText }}</span>
        }
      </div>
      <div
        [attr.role]="snap.role"
        [attr.aria-label]="label"
        [attr.aria-valuenow]="snap.ariaValueNow ?? null"
        [attr.aria-valuemin]="snap.ariaValueMin"
        [attr.aria-valuemax]="snap.ariaValueMax"
        [attr.aria-valuetext]="snap.ariaValueText ?? null"
        data-scope="progress-label"
        data-part="track"
      >
        <div
          data-scope="progress-label"
          data-part="fill"
          [style.inlineSize]="snap.percent !== null ? snap.percent + '%' : null"
        ></div>
      </div>
    </div>
  `,
})
export class MkProgressStatusBarComponent {
  @Input() label = 'Progress';
  @Input() value?: number | null;
  @Input() min = 0;
  @Input() max = 100;
  @Input() indeterminate = false;
  @Input() unit = '%';

  get snap() {
    return resolveProgressLabel({
      value: this.value,
      min: this.min,
      max: this.max,
      indeterminate: this.indeterminate,
      unit: this.unit,
    });
  }
}

@Component({
  selector: 'mk-range-header-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="range-header" data-part="root" [attr.data-valid]="resolved ? 'true' : 'false'">{{ resolved ? resolved.contentRange : '416 Range Not Satisfiable' }}</span>`,
})
export class MkRangeHeaderBadgeComponent {
  @Input() header = '';
  @Input() totalLength = 0;

  get resolved() {
    return parseByteRangeHeader(this.header, this.totalLength);
  }
}
