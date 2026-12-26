import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { formatDurationMs, parseRetryAfterMs, quotePosixArg, quotePowerShellArg } from '@monok-ui/core';

@Component({
  selector: 'mk-retry-after-banner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div role="status" data-scope="retry-after" data-part="root" [attr.data-wait-ms]="waitAttr">{{ message }}</div>`,
})
export class MkRetryAfterBannerComponent {
  @Input() headerValue = '';
  @Input() nowEpochMs?: number;

  get waitMs(): number | null {
    return parseRetryAfterMs(this.headerValue, { nowEpochMs: this.nowEpochMs });
  }

  get waitAttr(): string {
    return this.waitMs === null ? '' : String(this.waitMs);
  }

  get message(): string {
    const w = this.waitMs;
    if (w === null) return 'Rate limited — retry shortly';
    if (w === 0) return 'Ready to retry now';
    return `Rate limited — retry in ${formatDurationMs(w)}`;
  }
}

@Component({
  selector: 'mk-shell-snippet-block',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<code data-scope="shell-snippet" data-part="root" [attr.data-shell]="shell">{{ line }}</code>`,
})
export class MkShellSnippetBlockComponent {
  @Input() command = '';
  @Input() arg = '';
  @Input() shell: 'posix' | 'powershell' = 'posix';

  get line(): string {
    const quoted = this.shell === 'powershell' ? quotePowerShellArg(this.arg) : quotePosixArg(this.arg);
    return `${this.command} ${quoted}`;
  }
}
