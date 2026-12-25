import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { getCalloutSemantics, type CalloutSemantics, type CalloutTone } from '@monok-ui/core';

@Component({
  selector: 'mk-callout',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [attr.role]="semantics.role"
      [attr.aria-live]="semantics.ariaLive"
      data-scope="callout"
      data-part="root"
      [attr.data-tone]="semantics.tone"
    >
      @if (title) {
        <div data-part="title">{{ title }}</div>
      }
      <div data-part="body">
        <ng-content></ng-content>
      </div>
    </div>
  `,
})
export class MkCalloutComponent {
  @Input() tone: CalloutTone = 'info';
  @Input() title?: string;

  get semantics(): CalloutSemantics {
    return getCalloutSemantics(this.tone);
  }
}

export interface AngularDataListItem {
  id: string;
  label: string;
  value: string;
}

@Component({
  selector: 'mk-data-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dl data-scope="data-list" data-part="root" [attr.data-orientation]="orientation" style="margin: 0; display: grid; gap: 10px;">
      @for (item of items; track item.id) {
        <div data-part="item">
          <dt data-part="label">{{ item.label }}</dt>
          <dd data-part="value" style="margin: 0;">{{ item.value }}</dd>
        </div>
      }
    </dl>
  `,
})
export class MkDataListComponent {
  @Input() items: AngularDataListItem[] = [];
  @Input() orientation: 'horizontal' | 'vertical' = 'horizontal';
}
