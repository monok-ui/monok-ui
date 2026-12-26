import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { maskEmail, maskLast4, maskSecret } from '@monok-ui/core';

export type AngularMaskKind = 'last4' | 'email' | 'secret';

@Component({
  selector: 'mk-masked-value-text',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="masked-value" data-part="root" [attr.data-kind]="kind">{{ display }}</span>`,
})
export class MkMaskedValueTextComponent {
  @Input() value = '';
  @Input() kind: AngularMaskKind = 'secret';
  @Input() revealed = false;

  get display(): string {
    if (this.revealed) return this.value;
    if (this.kind === 'last4') return maskLast4(this.value);
    if (this.kind === 'email') return maskEmail(this.value);
    return maskSecret(this.value);
  }
}

@Component({
  selector: 'mk-queue-status-pill',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      data-scope="queue-status"
      data-part="root"
      [attr.data-has-failures]="failedCount > 0 ? 'true' : 'false'"
      role="status"
    >
      {{ completedCount }}/{{ totalCount }} done{{ failedCount > 0 ? ' · ' + failedCount + ' failed' : '' }}
    </span>
  `,
})
export class MkQueueStatusPillComponent {
  @Input() completedCount = 0;
  @Input() totalCount = 0;
  @Input() failedCount = 0;
}
