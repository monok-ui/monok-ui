import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { encodeBase64UrlUtf8, validateCspNonce } from '@monok-ui/core';

@Component({
  selector: 'mk-encoded-token-pill',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<code data-scope="encoded-token" data-part="root">{{ encoded }}</code>`,
})
export class MkEncodedTokenPillComponent {
  @Input() value = '';

  get encoded(): string {
    return encodeBase64UrlUtf8(this.value);
  }
}

@Component({
  selector: 'mk-csp-nonce-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="csp-nonce" data-part="root" [attr.data-valid]="isValidStr">{{ label }}</span>`,
})
export class MkCspNonceBadgeComponent {
  @Input() nonce?: string | null;

  get check() {
    return validateCspNonce(this.nonce);
  }

  get isValidStr(): string {
    return this.check.isValid ? 'true' : 'false';
  }

  get label(): string {
    const c = this.check;
    return c.isValid ? `Nonce valid (${c.rawByteLength * 8}-bit)` : `Nonce invalid (${c.reason})`;
  }
}
