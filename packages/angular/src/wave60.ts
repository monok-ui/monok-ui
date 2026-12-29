import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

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
