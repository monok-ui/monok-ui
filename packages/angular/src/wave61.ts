import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { computePageSlice } from '@monok-ui/core';

@Component({
  selector: 'mk-page-slice-readout',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="page-slice" data-part="root">{{ label }}</span>`,
})
export class MkPageSliceReadoutComponent {
  @Input() total = 0;
  @Input() page = 1;
  @Input() pageSize = 10;

  get label(): string {
    const slice = computePageSlice({ total: this.total, page: this.page, pageSize: this.pageSize });
    return slice.rangeEnd === 0 ? '0 of 0' : `${slice.rangeStart}–${slice.rangeEnd} of ${this.total}`;
  }
}
