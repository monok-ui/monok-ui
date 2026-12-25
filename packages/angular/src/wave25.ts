import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import {
  computeBreadcrumbItems,
  type BreadcrumbEntry,
  type BreadcrumbItemSpec,
} from '@monok-ui/core';

@Component({
  selector: 'mk-breadcrumbs',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav data-scope="breadcrumbs" data-part="root" [attr.aria-label]="ariaLabel">
      <ol style="list-style: none; margin: 0; padding: 0; display: inline-flex; align-items: center; gap: 6px; flex-wrap: wrap;">
        @for (entry of entries; track entry.id; let idx = $index) {
          <li [attr.data-part]="entry.kind === 'ellipsis' ? 'ellipsis' : 'item'" style="display: inline-flex; align-items: center; gap: 6px;">
            @if (idx > 0) {
              <span data-part="separator" aria-hidden="true">{{ separator }}</span>
            }
            @if (entry.kind === 'ellipsis') {
              <span [attr.aria-label]="(entry.collapsedItems?.length || 0) + ' hidden levels'">{{ entry.label }}</span>
            } @else if (entry.isCurrent) {
              <span aria-current="page" data-part="current">{{ entry.label }}</span>
            } @else {
              <a [attr.href]="entry.href || '#'" data-part="link" (click)="onClick($event, entry)">{{ entry.label }}</a>
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class MkBreadcrumbsComponent {
  @Input() items: BreadcrumbItemSpec[] = [];
  @Input() maxItems?: number;
  @Input() itemsBeforeCollapse = 1;
  @Input() itemsAfterCollapse?: number;
  @Input() ellipsisLabel = '…';
  @Input() separator = '/';
  @Input() ariaLabel = 'Breadcrumb';
  @Output() navigate = new EventEmitter<BreadcrumbItemSpec>();

  get entries(): BreadcrumbEntry[] {
    return computeBreadcrumbItems(this.items, {
      maxItems: this.maxItems,
      itemsBeforeCollapse: this.itemsBeforeCollapse,
      itemsAfterCollapse: this.itemsAfterCollapse,
      ellipsisLabel: this.ellipsisLabel,
    });
  }

  onClick(event: Event, entry: BreadcrumbEntry): void {
    event.preventDefault();
    this.navigate.emit({ id: entry.id, label: entry.label, href: entry.href });
  }
}

@Component({
  selector: 'mk-fieldset',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <fieldset data-scope="fieldset" data-part="root" [disabled]="disabled">
      <legend data-part="legend">{{ legend }}</legend>
      @if (description) {
        <p data-part="description">{{ description }}</p>
      }
      <ng-content></ng-content>
    </fieldset>
  `,
})
export class MkFieldsetComponent {
  @Input() legend = '';
  @Input() description?: string;
  @Input() disabled = false;
}
