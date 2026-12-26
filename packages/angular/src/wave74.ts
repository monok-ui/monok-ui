import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import {
  resolveSeparatorSemantics,
  type SeparatorOrientation,
} from '@monok-ui/core';

@Component({
  selector: 'mk-separator',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [attr.role]="sem.role"
      [attr.aria-orientation]="sem.ariaOrientation ?? null"
      data-scope="separator"
      data-part="root"
      [attr.data-orientation]="sem.orientation"
      [attr.data-decorative]="sem.decorative ? 'true' : 'false'"
    ></div>
  `,
})
export class MkSeparatorComponent {
  @Input() orientation: SeparatorOrientation = 'horizontal';
  @Input() decorative = false;

  get sem() {
    return resolveSeparatorSemantics({
      orientation: this.orientation,
      decorative: this.decorative,
    });
  }
}
