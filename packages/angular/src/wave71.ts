import { ChangeDetectionStrategy, Component, Input, OnChanges, OnDestroy, OnInit } from '@angular/core';
import {
  createDrawerModeMachine,
  parseMimeType,
  type DrawerModeEvent,
  type DrawerModeProps,
  type DrawerModeSnapshot,
  type OverlayModality,
} from '@monok-ui/core';
import { createMachineSignal, type MachineSignalBridge } from './machine-signal.js';

@Component({
  selector: 'mk-mime-type-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="mime-type" data-part="root" [attr.data-safe-inline]="safeInlineStr">{{ label }}</span>`,
})
export class MkMimeTypeBadgeComponent {
  @Input() mime = '';

  get parsed() {
    return parseMimeType(this.mime);
  }

  get safeInlineStr(): string {
    return this.parsed?.isSafeInline ? 'true' : 'false';
  }

  get label(): string {
    const p = this.parsed;
    return p ? (p.isSafeInline ? p.essence : `${p.essence} (download only)`) : 'Invalid MIME';
  }
}

@Component({
  selector: 'mk-responsive-overlay-frame',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (bridge.snapshot().open) {
      <div
        data-scope="drawer-mode"
        data-part="root"
        [attr.data-presentation]="bridge.snapshot().presentation"
        [attr.data-modality]="bridge.snapshot().modality"
        [attr.data-animation]="bridge.snapshot().animationMode"
        role="dialog"
        [attr.aria-modal]="bridge.snapshot().modality === 'modal' ? 'true' : null"
        [attr.aria-label]="title"
      >
        <ng-content />
      </div>
    }
  `,
})
export class MkResponsiveOverlayFrameComponent implements OnInit, OnChanges, OnDestroy {
  @Input() open = false;
  @Input() viewportWidth = 1024;
  @Input() breakpointPx = 768;
  @Input() modality: OverlayModality = 'modal';
  @Input() reducedMotion = false;
  @Input() title = 'Overlay';

  private _bridge?: MachineSignalBridge<DrawerModeSnapshot, DrawerModeEvent, DrawerModeProps>;

  get bridge(): MachineSignalBridge<DrawerModeSnapshot, DrawerModeEvent, DrawerModeProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createDrawerModeMachine(this.buildProps()));
    }
    return this._bridge;
  }

  private buildProps(): DrawerModeProps {
    return {
      open: this.open,
      viewportWidth: this.viewportWidth,
      breakpointPx: this.breakpointPx,
      modality: this.modality,
      reducedMotion: this.reducedMotion,
    };
  }

  ngOnInit(): void {
    this.bridge.replaceProps(this.buildProps());
  }

  ngOnChanges(): void {
    this._bridge?.replaceProps(this.buildProps());
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}
