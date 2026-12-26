import {
  ChangeDetectionStrategy,
  Component,
  Input,
  type OnDestroy,
} from '@angular/core';
import { createStickyHeaderMachine } from '@monok-ui/core';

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
  selector: 'mk-sticky-elevation-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      data-scope="sticky-header"
      data-part="root"
      [attr.data-elevated]="snapshot.elevated ? 'true' : 'false'"
    >
      <ng-content />
    </header>
  `,
})
export class MkStickyElevationHeaderComponent implements OnDestroy {
  @Input() set scrollTop(value: number) {
    this.machine.send({ type: 'SCROLL', scrollTop: value });
  }

  private readonly machine = createStickyHeaderMachine({ enterPx: 16, exitPx: 8 });

  get snapshot() {
    return this.machine.getSnapshot();
  }

  ngOnDestroy(): void {
    this.machine.destroy();
  }
}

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
