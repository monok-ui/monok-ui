import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { computeBackoffDelayMs } from '@monok-ui/core';

@Component({
  selector: 'mk-query-param-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span data-scope="query-param" data-part="root">
      <span data-part="key">{{ name }}=</span><span data-part="value">{{ value }}</span>
    </span>
  `,
})
export class MkQueryParamBadgeComponent {
  @Input() name = '';
  @Input() value = '';
}

@Component({
  selector: 'mk-retry-countdown-pill',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="retry-pill" data-part="root" role="status">Retry in {{ delaySec }}s</span>`,
})
export class MkRetryCountdownPillComponent {
  @Input() attempt = 0;
  @Input() baseMs = 1000;
  @Input() maxMs = 30_000;

  get delaySec(): string {
    return (computeBackoffDelayMs({ attempt: this.attempt, baseMs: this.baseMs, maxMs: this.maxMs }) / 1000).toFixed(1);
  }
}
