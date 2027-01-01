import { booleanAttribute, Component, EventEmitter, Input, Output } from '@angular/core';
import type { GlowTileMode, GlowTileTone } from '../shared/theme.js';

export type { GlowTileMode, GlowTileTone };

@Component({
  selector: 'mk-glow-tile',
  standalone: true,
  host: { style: 'display: contents' },
  template: `
    <button
      class="mk-glow-tile"
      [type]="type"
      [attr.aria-label]="label"
      [attr.aria-pressed]="pressed === undefined ? null : String(pressed)"
      [attr.data-mode]="mode || null"
      [attr.data-tone]="tone"
      [disabled]="disabled"
      [style.--mk-glow-tile-light]="glow || null"
      (click)="press.emit()"
    >
      <ng-content />
    </button>
  `,
})
export class GlowTile {
  /** Name of the action, for screen readers. */
  @Input({ required: true }) label = '';
  /** Color of the light: any CSS color. Follows the tone when left out. */
  @Input() glow?: string;
  /** Fixes light or dark mode. Follows the system color scheme when left out. */
  @Input() mode?: GlowTileMode;
  /** Preset color of the light. Defaults to `azure`. */
  @Input() tone: GlowTileTone = 'azure';
  /** Pressed state when used as a toggle button. */
  @Input() pressed?: boolean;
  /** Disables the tile. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Button type attribute. */
  @Input() type: 'button' | 'submit' | 'reset' = 'button';

  /** Emitted when the tile is clicked. */
  @Output() press = new EventEmitter<void>();

  protected readonly String = String;
}
