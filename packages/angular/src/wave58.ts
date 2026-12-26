import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { formatChordDisplay, truncateMiddle } from '@monok-ui/core';

@Component({
  selector: 'mk-truncated-id-text',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="truncated-id" data-part="root" [attr.title]="value">{{ display }}</span>`,
})
export class MkTruncatedIdTextComponent {
  @Input() value = '';
  @Input() headChars = 6;
  @Input() tailChars = 4;

  get display(): string {
    return truncateMiddle(this.value, this.headChars, this.tailChars);
  }
}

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
