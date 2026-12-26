import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  auditCspPolicy,
  resolveSeparatorSemantics,
  type SeparatorOrientation,
} from '@monok-ui/core';

@Component({
  selector: 'mk-separator',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [attr.role]="sem.role"
      [attr.aria-orientation]="sem.ariaOrientation ?? null"
      data-scope="separator"
      data-part="root"
      [attr.data-orientation]="sem.orientation"
      [attr.data-decorative]="sem.decorative ? 'true' : 'false'"
    ></div>
  `,
})
export class MkSeparatorComponent {
  @Input() orientation: SeparatorOrientation = 'horizontal';
  @Input() decorative = false;

  get sem() {
    return resolveSeparatorSemantics({
      orientation: this.orientation,
      decorative: this.decorative,
    });
  }
}

@Component({
  selector: 'mk-csp-audit-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="csp-policy" data-part="root" [attr.data-safe]="report.isStrictSafe ? 'true' : 'false'">{{ label }}</span>`,
})
export class MkCspAuditBadgeComponent {
  @Input() policy = '';

  get report() {
    return auditCspPolicy(this.policy);
  }

  get label(): string {
    const r = this.report;
    return r.isStrictSafe ? 'CSP strict' : `CSP ${r.findings.length} issue(s)`;
  }
}
