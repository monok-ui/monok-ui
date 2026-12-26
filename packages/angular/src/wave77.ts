import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { negotiateContentEncoding, resolveSkeletonA11y } from '@monok-ui/core';

@Component({
  selector: 'mk-skeleton-block',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [attr.role]="a11y.role ?? null"
      [attr.aria-busy]="a11y.ariaBusy ?? null"
      [attr.aria-hidden]="a11y.ariaHidden ?? null"
      [attr.aria-label]="a11y.ariaLabel ?? null"
      data-scope="skeleton-a11y"
      data-part="root"
      [attr.data-decorative]="a11y.decorative ? 'true' : 'false'"
    ></div>
  `,
})
export class MkSkeletonBlockComponent {
  @Input() decorative = true;
  @Input() label?: string;

  get a11y() {
    return resolveSkeletonA11y({ decorative: this.decorative, label: this.label });
  }
}

@Component({
  selector: 'mk-encoding-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="content-encoding" data-part="root" [attr.data-encoding]="chosen ?? 'none'">{{ chosen ?? '406 Not Acceptable' }}</span>`,
})
export class MkEncodingBadgeComponent {
  @Input() acceptEncoding = '';
  @Input() supported: readonly string[] = ['br', 'gzip', 'identity'];

  get chosen(): string | null {
    return negotiateContentEncoding(this.acceptEncoding, this.supported);
  }
}
