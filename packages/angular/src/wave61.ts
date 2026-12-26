import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { computePageSlice, slugify } from '@monok-ui/core';

@Component({
  selector: 'mk-slug-preview-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="slug-preview" data-part="root">{{ prefix }}{{ slug }}</span>`,
})
export class MkSlugPreviewBadgeComponent {
  @Input() source = '';
  @Input() prefix = '/';
  @Input() maxLength = 64;

  get slug(): string {
    return slugify(this.source, this.maxLength);
  }
}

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
