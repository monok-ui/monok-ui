import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { extractInitials, pickAvatarToneIndex, validateEnvKey } from '@monok-ui/core';

@Component({
  selector: 'mk-initials-chip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="initials-chip" data-part="root" [attr.data-tone]="tone" [attr.aria-label]="name">{{ initials }}</span>`,
})
export class MkInitialsChipComponent {
  @Input() name = '';
  @Input() buckets = 6;

  get initials(): string {
    return extractInitials(this.name);
  }

  get tone(): number {
    return pickAvatarToneIndex(this.name, this.buckets);
  }
}

@Component({
  selector: 'mk-env-key-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="env-key-badge" data-part="root" [attr.data-state]="state">{{ display }}</span>`,
})
export class MkEnvKeyStatusBadgeComponent {
  @Input() envKey = '';

  get state(): string {
    const check = validateEnvKey(this.envKey);
    return !check.isValid ? 'invalid' : check.isRisky ? 'risky' : 'valid';
  }

  get display(): string {
    const check = validateEnvKey(this.envKey);
    const suffix = !check.isValid ? ` (${check.reason})` : check.isRisky ? ' (risky)' : '';
    return `${check.normalizedKey || '(empty)'}${suffix}`;
  }
}
