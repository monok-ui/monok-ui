import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { createDownloadDescriptor, parseVaryHeader } from '@monok-ui/core';

@Component({
  selector: 'mk-vary-header-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="vary-header" data-part="root" [attr.data-state]="state">{{ label }}</span>`,
})
export class MkVaryHeaderBadgeComponent {
  @Input() header = '';

  get parsed() {
    return parseVaryHeader(this.header);
  }

  get state(): string {
    const p = this.parsed;
    if (!p) return 'invalid';
    if (p.wildcard) return 'wildcard';
    return p.headers.length === 0 ? 'empty' : 'valid';
  }

  get label(): string {
    const p = this.parsed;
    if (!p) return 'Invalid Vary';
    if (p.wildcard) return 'Vary: *';
    return p.headers.length === 0 ? 'Vary: (none)' : `Vary: ${p.headers.join(', ')}`;
  }
}

@Component({
  selector: 'mk-download-button',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<a data-scope="download-trigger" data-part="root" [attr.data-valid]="desc.valid ? 'true' : 'false'" [attr.data-mime]="desc.mimeType" [attr.download]="desc.fileName" [attr.href]="href ?? null">{{ label ?? ('Download ' + desc.fileName) }}</a>`,
})
export class MkDownloadButtonComponent {
  @Input() fileName = 'download.txt';
  @Input() mimeType = 'application/octet-stream';
  @Input() href?: string;
  @Input() label?: string;

  get desc() {
    return createDownloadDescriptor(this.fileName, this.mimeType);
  }
}
