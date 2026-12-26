import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { formatDurationMs } from '@monok-ui/core';

@Component({
  selector: 'mk-duration-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="duration-badge" data-part="root" [attr.title]="exactTitle" [attr.aria-label]="ariaLabel">{{ label }}</span>`,
})
export class MkDurationBadgeComponent {
  @Input() ms = 0;
  @Input() maxUnits = 2;
  @Input() compact = true;

  get safeTotal(): number {
    return Number.isFinite(this.ms) ? Math.max(0, Math.floor(Math.abs(this.ms))) : 0;
  }

  get label(): string {
    return formatDurationMs(this.ms, { maxUnits: this.maxUnits, compact: this.compact });
  }

  get exactTitle(): string {
    return `${this.safeTotal.toLocaleString()} ms`;
  }

  get ariaLabel(): string {
    return `${this.label} (${this.safeTotal} milliseconds)`;
  }
}
