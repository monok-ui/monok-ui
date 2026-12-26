import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

let readMoreIdCounter = 0;

@Component({
  selector: 'mk-read-more',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div data-scope="read-more" data-part="root" [attr.data-expanded]="expanded ? 'true' : 'false'">
      <p
        [attr.id]="contentId"
        data-part="content"
        [style.margin]="0"
        [style.overflow]="expanded ? null : 'hidden'"
        [style.display]="expanded ? null : '-webkit-box'"
        [style.-webkit-box-orient]="expanded ? null : 'vertical'"
        [style.-webkit-line-clamp]="expanded ? null : lines"
      >
        {{ text }}
      </p>
      <button
        type="button"
        data-part="trigger"
        [attr.aria-expanded]="expanded"
        [attr.aria-controls]="contentId"
        (click)="expanded = !expanded"
      >
        {{ expanded ? collapseLabel : expandLabel }}
      </button>
    </div>
  `,
})
export class MkReadMoreComponent {
  @Input() text = '';
  @Input() lines = 3;
  @Input() expandLabel = 'Read more';
  @Input() collapseLabel = 'Collapse';
  @Input() expanded = false;
  readonly contentId = `mk-rm-${++readMoreIdCounter}`;
}
