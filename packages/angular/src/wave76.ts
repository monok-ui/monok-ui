import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  formatKbdChord,
  getPaginationLinks,
  type KbdPlatform,
} from '@monok-ui/core';

@Component({
  selector: 'mk-kbd-hint',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<kbd data-scope="kbd-chord" data-part="root" [attr.data-platform]="platform" [attr.aria-label]="formatted.ariaLabel">{{ formatted.displayText }}</kbd>`,
})
export class MkKbdHintComponent {
  @Input() chord = '';
  @Input() platform: KbdPlatform = 'mac';

  get formatted() {
    return formatKbdChord(this.chord, this.platform);
  }
}

@Component({
  selector: 'mk-link-rel-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="link-header" data-part="root" [attr.data-rel]="rel" [attr.data-present]="target ? 'true' : 'false'">{{ target ? rel + ': ' + target : rel + ': none' }}</span>`,
})
export class MkLinkRelBadgeComponent {
  @Input() header = '';
  @Input() rel: 'next' | 'prev' | 'first' | 'last' = 'next';

  get target(): string | null {
    return getPaginationLinks(this.header)[this.rel];
  }
}
