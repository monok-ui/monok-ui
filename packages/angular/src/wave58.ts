import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { formatChordDisplay } from '@monok-ui/core';

@Component({
  selector: 'mk-shortcut-chord-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<kbd data-scope="shortcut-chord" data-part="root">{{ label }}</kbd>`,
})
export class MkShortcutChordBadgeComponent {
  @Input() chord = '';
  @Input() isMac = true;

  get label(): string {
    return formatChordDisplay(this.chord, this.isMac);
  }
}
