import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { splitHighlightSegments, type HighlightSegment } from '@monok-ui/core';

@Component({
  selector: 'mk-highlight-text',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span data-scope="highlight-match" data-part="root">
      @for (seg of segments; track $index) {
        @if (seg.matched) {
          <mark data-scope="highlight-match" data-part="mark">{{ seg.text }}</mark>
        } @else {
          {{ seg.text }}
        }
      }
    </span>
  `,
})
export class MkHighlightTextComponent {
  @Input() text = '';
  @Input() query: string | readonly string[] = '';
  @Input() caseSensitive = false;
  @Input() wholeWord = false;

  get segments(): HighlightSegment[] {
    return splitHighlightSegments(this.text, this.query, {
      caseSensitive: this.caseSensitive,
      wholeWord: this.wholeWord,
    });
  }
}
