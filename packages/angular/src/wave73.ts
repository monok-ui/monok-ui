import { ChangeDetectionStrategy, Component, Input, OnChanges, OnDestroy, OnInit } from '@angular/core';
import {
  createFieldsetMachine,
  isAllowedOrigin,
  type FieldsetEvent,
  type FieldsetProps,
  type FieldsetSnapshot,
} from '@monok-ui/core';
import { createMachineSignal, type MachineSignalBridge } from './machine-signal.js';

let nextFieldsetSeq = 0;

@Component({
  selector: 'mk-fieldset-group',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      [attr.role]="bridge.snapshot().role"
      [attr.aria-labelledby]="bridge.snapshot().ariaLabelledBy ?? null"
      [attr.aria-describedby]="bridge.snapshot().ariaDescribedBy ?? null"
      [attr.aria-invalid]="bridge.snapshot().ariaInvalid ?? null"
      [attr.aria-disabled]="bridge.snapshot().ariaDisabled ?? null"
      data-scope="fieldset"
      data-part="root"
      [attr.data-disabled]="bridge.snapshot().disabled ? 'true' : null"
      [attr.data-invalid]="bridge.snapshot().invalid ? 'true' : null"
    >
      <div [id]="legendId" data-scope="fieldset" data-part="legend">
        {{ legend }}@if (bridge.snapshot().required) {<span aria-hidden="true"> *</span>}
      </div>
      @if (description) {
        <p [id]="descriptionId" data-scope="fieldset" data-part="description">{{ description }}</p>
      }
      <div data-scope="fieldset" data-part="content">
        <ng-content />
      </div>
      @if (invalid && errorMessage) {
        <p [id]="errorId" data-scope="fieldset" data-part="error" role="alert">{{ errorMessage }}</p>
      }
    </div>
  `,
})
export class MkFieldsetGroupComponent implements OnInit, OnChanges, OnDestroy {
  @Input() legend = '';
  @Input() description?: string;
  @Input() errorMessage?: string;
  @Input() disabled = false;
  @Input() readOnly = false;
  @Input() required = false;
  @Input() invalid = false;

  readonly legendId = `mk-fieldset-${++nextFieldsetSeq}`;

  get descriptionId(): string {
    return `${this.legendId}-desc`;
  }

  get errorId(): string {
    return `${this.legendId}-err`;
  }

  private _bridge?: MachineSignalBridge<FieldsetSnapshot, FieldsetEvent, FieldsetProps>;

  get bridge(): MachineSignalBridge<FieldsetSnapshot, FieldsetEvent, FieldsetProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createFieldsetMachine(this.buildProps()));
    }
    return this._bridge;
  }

  private buildProps(): FieldsetProps {
    return {
      disabled: this.disabled,
      readOnly: this.readOnly,
      required: this.required,
      invalid: this.invalid,
      legendId: this.legendId,
      descriptionId: this.description ? this.descriptionId : undefined,
      errorId: this.invalid && this.errorMessage ? this.errorId : undefined,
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
  selector: 'mk-origin-trust-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span data-scope="safe-origin" data-part="root" [attr.data-allowed]="allowed ? 'true' : 'false'">{{ allowed ? 'Trusted origin' : 'Untrusted origin' }}</span>`,
})
export class MkOriginTrustBadgeComponent {
  @Input() origin = '';
  @Input() allowlist: readonly string[] = [];

  get allowed(): boolean {
    return isAllowedOrigin(this.origin, this.allowlist);
  }
}
