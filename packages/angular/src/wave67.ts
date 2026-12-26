import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { compileJsonPointer, resolveExternalLinkRel } from '@monok-ui/core';

@Component({
  selector: 'mk-json-path-pill',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<code data-scope="json-path" data-part="root">{{ pointer }}</code>`,
})
export class MkJsonPathPillComponent {
  @Input() tokens: ReadonlyArray<string> = [];

  get pointer(): string {
    return compileJsonPointer(this.tokens) || '(root)';
  }
}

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
