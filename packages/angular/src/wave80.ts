import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { classifyHttpStatus, formatObjectPosition, type FocalPoint } from '@monok-ui/core';

@Component({
  selector: 'mk-http-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="http-status" data-part="root" [attr.data-class]="info?.statusClass ?? 'invalid'" [attr.data-retryable]="info?.isRetryable ? 'true' : 'false'">{{ info ? (info.code + ' (' + info.statusClass + ')') : 'Invalid status' }}</span>`,
})
export class MkHttpStatusBadgeComponent {
  @Input() code = 200;

  get info() {
    return classifyHttpStatus(this.code);
  }
}

@Component({
  selector: 'mk-focal-frame',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div data-scope="aspect-crop" data-part="root" [attr.data-object-position]="objectPosition" [style.aspect-ratio]="aspectRatio"><ng-content></ng-content></div>`,
})
export class MkFocalFrameComponent {
  @Input() focal: FocalPoint = { x: 0.5, y: 0.5 };
  @Input() aspectRatio = '16 / 9';

  get objectPosition(): string {
    return formatObjectPosition(this.focal);
  }
}
