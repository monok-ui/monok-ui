import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

export type AngularPermissionState =
  | 'granted'
  | 'denied'
  | 'not_determined'
  | 'restricted'
  | 'limited'
  | 'unavailable';

const STATE_LABEL: Record<AngularPermissionState, string> = {
  granted: 'Allowed',
  denied: 'Denied',
  not_determined: 'Not requested',
  restricted: 'Restricted',
  limited: 'Limited',
  unavailable: 'Unavailable',
};

@Component({
  selector: 'mk-permission-status-pill',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span data-scope="permission-pill" data-part="root" [attr.data-state]="state">
      {{ capability }}: {{ label }}
    </span>
  `,
})
export class MkPermissionStatusPillComponent {
  @Input() capability = '';
  @Input() state: AngularPermissionState = 'unavailable';

  get label(): string {
    return STATE_LABEL[this.state];
  }
}
