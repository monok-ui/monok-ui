import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { computeQuotaPercent, formatBytes, type ByteStandard } from '@monok-ui/core';

@Component({
  selector: 'mk-file-size-label',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="file-size" data-part="root">{{ formatted }}</span>`,
})
export class MkFileSizeLabelComponent {
  @Input() bytes = 0;
  @Input() standard: ByteStandard = 'iec';
  @Input() decimals = 1;

  get formatted(): string {
    return formatBytes(this.bytes, { standard: this.standard, decimals: this.decimals });
  }
}

@Component({
  selector: 'mk-storage-quota-summary',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div data-scope="storage-quota" data-part="root">
      <span>{{ summary }}</span>
      <div
        role="progressbar"
        [attr.aria-label]="label"
        aria-valuemin="0"
        aria-valuemax="100"
        [attr.aria-valuenow]="pct"
        data-part="track"
      >
        <div data-part="fill" [style.--mk-quota-pct]="pct + '%'"></div>
      </div>
    </div>
  `,
})
export class MkStorageQuotaSummaryComponent {
  @Input() label = 'Storage';
  @Input() usedBytes = 0;
  @Input() totalBytes = 0;
  @Input() standard: ByteStandard = 'iec';

  get pct(): number {
    return computeQuotaPercent(this.usedBytes, this.totalBytes);
  }

  get summary(): string {
    return `${this.label}: ${formatBytes(this.usedBytes, { standard: this.standard })} / ${formatBytes(this.totalBytes, { standard: this.standard })} (${this.pct}%)`;
  }
}
