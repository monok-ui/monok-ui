import { ChangeDetectionStrategy, Component, Input, OnChanges, OnDestroy, OnInit } from '@angular/core';
import {
  createButtonGroupMachine,
  parseCacheControlMaxAge,
  type ButtonGroupEvent,
  type ButtonGroupOrientation,
  type ButtonGroupProps,
  type ButtonGroupSnapshot,
} from '@monok-ui/core';
import { createMachineSignal, type MachineSignalBridge } from './machine-signal.js';

@Component({
  selector: 'mk-button-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      data-scope="button-group"
      data-part="root"
      [attr.data-orientation]="bridge.snapshot().orientation"
      [attr.data-attached]="bridge.snapshot().attached ? 'true' : 'false'"
      [attr.data-disabled]="bridge.snapshot().disabled ? 'true' : 'false'"
      [attr.role]="bridge.snapshot().role"
      [attr.aria-label]="ariaLabel"
      [attr.aria-disabled]="bridge.snapshot().disabled ? 'true' : null"
    >
      <ng-content />
    </div>
  `,
})
export class MkButtonGroupComponent implements OnInit, OnChanges, OnDestroy {
  @Input() ariaLabel = 'Actions';
  @Input() orientation: ButtonGroupOrientation = 'horizontal';
  @Input() attached = true;
  @Input() disabled = false;
  @Input() itemCount = 0;
  @Input() minTargetPx = 32;

  private _bridge?: MachineSignalBridge<ButtonGroupSnapshot, ButtonGroupEvent, ButtonGroupProps>;

  get bridge(): MachineSignalBridge<ButtonGroupSnapshot, ButtonGroupEvent, ButtonGroupProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createButtonGroupMachine(this.buildProps()));
    }
    return this._bridge;
  }

  private buildProps(): ButtonGroupProps {
    return {
      orientation: this.orientation,
      attached: this.attached,
      disabled: this.disabled,
      itemCount: this.itemCount,
      minTargetPx: this.minTargetPx,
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

@Component({
  selector: 'mk-http-cache-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="http-cache" data-part="root" [attr.data-cacheable]="isCacheableStr">{{ label }}</span>`,
})
export class MkHttpCacheBadgeComponent {
  @Input() cacheControl = '';

  get maxAge(): number | null {
    return parseCacheControlMaxAge(this.cacheControl);
  }

  get isCacheableStr(): string {
    return this.maxAge !== null ? 'true' : 'false';
  }

  get label(): string {
    const secs = this.maxAge;
    return secs !== null ? `Cache ${secs}s` : 'No cache';
  }
}
