import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { compareSemver2, parseSemver2 } from '@monok-ui/core';

@Component({
  selector: 'mk-version-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="version-badge" data-part="root" [attr.data-prerelease]="isPrerelease" [attr.aria-label]="ariaLabel"><span>{{ base }}</span>@if (build) {<span data-part="build">+{{ build }}</span>}</span>`,
})
export class MkVersionBadgeComponent {
  @Input() version = '';

  get parsed() {
    return parseSemver2(this.version);
  }

  get isPrerelease(): string {
    return this.parsed?.isPrerelease ? 'true' : 'false';
  }

  get base(): string {
    const p = this.parsed;
    return p ? `${p.core}${p.isPrerelease ? `-${p.prerelease.join('.')}` : ''}` : this.version;
  }

  get build(): string | null {
    return this.parsed?.build ?? null;
  }

  get ariaLabel(): string {
    const p = this.parsed;
    return p ? `Version ${this.base}${p.isPrerelease ? ' (pre-release)' : ' (stable)'}` : `Invalid version ${this.version}`;
  }
}

@Component({
  selector: 'mk-update-banner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div role="status" data-scope="update-banner" data-part="root" [attr.data-direction]="direction">{{ message }}</div>`,
})
export class MkUpdateBannerComponent {
  @Input() currentVersion = '';
  @Input() targetVersion = '';

  get direction(): string {
    const cmp = compareSemver2(this.currentVersion, this.targetVersion);
    return cmp === null ? 'unknown' : cmp < 0 ? 'upgrade' : cmp > 0 ? 'downgrade' : 'same';
  }

  get message(): string {
    const d = this.direction;
    if (d === 'upgrade') return `Update available: ${this.currentVersion} → ${this.targetVersion}`;
    if (d === 'downgrade') return `Downgrade warning: ${this.currentVersion} → ${this.targetVersion}`;
    if (d === 'same') return `Up to date (${this.currentVersion})`;
    return `Unrecognized version comparison (${this.currentVersion} / ${this.targetVersion})`;
  }
}
