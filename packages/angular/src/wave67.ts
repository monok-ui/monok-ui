import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { resolveExternalLinkRel } from '@monok-ui/core';

@Component({
  selector: 'mk-external-link',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<a data-scope="external-link" data-part="root" [attr.href]="href" [attr.target]="target" [attr.rel]="computedRel"><ng-content /></a>`,
})
export class MkExternalLinkComponent {
  @Input() href = '';
  @Input() target = '_blank';
  @Input() rel?: string;
  @Input() stripReferrer = false;
  @Input() ugc = false;

  get computedRel(): string | null {
    return (
      resolveExternalLinkRel({
        target: this.target,
        existingRel: this.rel,
        stripReferrer: this.stripReferrer,
        ugc: this.ugc,
      }) ?? null
    );
  }
}
