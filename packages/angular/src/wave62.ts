import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { clampRatio, computeMeterStatus, serializeCsvRow } from '@monok-ui/core';

@Component({
  selector: 'mk-csv-export-preview',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<code data-scope="csv-preview" data-part="root">{{ line }}</code>`,
})
export class MkCsvExportPreviewComponent {
  @Input() cells: ReadonlyArray<string | number | boolean | null | undefined> = [];
  @Input() neutralizeFormulas = true;

  get line(): string {
    return serializeCsvRow(this.cells, { neutralizeFormulas: this.neutralizeFormulas });
  }
}

@Component({
  selector: 'mk-quota-ratio-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div data-scope="quota-ratio" data-part="root" [attr.data-status]="status"><div role="meter" [attr.aria-label]="label" [attr.aria-valuemin]="min" [attr.aria-valuemax]="max" [attr.aria-valuenow]="clampedValue" data-part="track"><div data-part="fill" [style.--mk-ratio-pct]="pctCss"></div></div></div>`,
})
export class MkQuotaRatioBarComponent {
  @Input() label = '';
  @Input() value = 0;
  @Input() min = 0;
  @Input() max = 100;
  @Input() low?: number;
  @Input() high?: number;
  @Input() optimum?: number;

  get clampedValue(): number {
    return clampRatio({ value: this.value, min: this.min, max: this.max }).value;
  }

  get pctCss(): string {
    return `${clampRatio({ value: this.value, min: this.min, max: this.max }).percent}%`;
  }

  get status(): string {
    return computeMeterStatus({
      value: this.value,
      min: this.min,
      max: this.max,
      low: this.low,
      high: this.high,
      optimum: this.optimum,
    });
  }
}
