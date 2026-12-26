import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { parseHstsHeader, splitHighlightSegments, type HighlightSegment } from '@monok-ui/core';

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

@Component({
  selector: 'mk-hsts-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="hsts-header" data-part="root" [attr.data-status]="status" [attr.data-preload]="preloadEligible ? 'true' : 'false'">{{ label }}</span>`,
})
export class MkHstsStatusBadgeComponent {
  @Input() header = '';

  get policy() {
    return parseHstsHeader(this.header);
  }

  get preloadEligible(): boolean {
    return this.policy?.preloadEligible === true;
  }

  get status(): string {
    const p = this.policy;
    if (!p) return 'invalid';
    if (p.preloadEligible) return 'preload';
    return p.maxAge > 0 ? 'active' : 'disabled';
  }

  get label(): string {
    const p = this.policy;
    if (!p) return 'Invalid HSTS';
    return p.preloadEligible ? `HSTS Preload (${p.maxAge}s)` : `HSTS (${p.maxAge}s)`;
  }
}
