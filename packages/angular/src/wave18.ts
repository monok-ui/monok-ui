import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { normalizeErrorSummary, type ErrorSummaryItem } from '@monok-ui/core';
import { focusFieldById } from '@monok-ui/dom';

@Component({
  selector: 'mk-error-summary',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (validErrors.length > 0) {
      <div data-scope="error-summary" data-part="root" role="alert" tabindex="-1">
        <h2 data-part="title">{{ title }}</h2>
        <ul data-part="list">
          @for (item of validErrors; track item.fieldId + ':' + item.message) {
            <li data-part="item">
              <a [href]="'#' + item.fieldId" data-part="link" (click)="onJump($event, item.fieldId)">
                {{ item.label ? item.label + ': ' + item.message : item.message }}
              </a>
            </li>
          }
        </ul>
      </div>
    }
  `,
})
export class MkErrorSummaryComponent {
  @Input() errors: ErrorSummaryItem[] = [];
  @Input() title = 'There is a problem';
  @Output() selectField = new EventEmitter<string>();

  get validErrors(): ErrorSummaryItem[] {
    return normalizeErrorSummary(this.errors);
  }

  onJump(event: Event, fieldId: string): void {
    event.preventDefault();
    focusFieldById(fieldId);
    this.selectField.emit(fieldId);
  }
}
