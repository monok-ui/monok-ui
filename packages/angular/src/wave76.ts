import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  formatKbdChord,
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
