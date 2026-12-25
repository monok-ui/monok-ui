import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { formatHotkeyDisplay, type HotkeyPlatform } from '@monok-ui/core';
import { detectHotkeyPlatform } from '@monok-ui/dom';

@Component({
  selector: 'mk-kbd-shortcut',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<kbd data-scope="kbd" data-part="root" [attr.aria-label]="display">{{ display }}</kbd>`,
})
export class MkKbdShortcutComponent {
  @Input() hotkey = '';
  @Input() platform?: HotkeyPlatform;

  get display(): string {
    if (!this.hotkey) return '';
    return formatHotkeyDisplay(this.hotkey, this.platform ?? detectHotkeyPlatform());
  }
}
