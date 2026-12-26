import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { extractInitials, pickAvatarToneIndex } from '@monok-ui/core';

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
