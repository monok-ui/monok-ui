import {
  Component,
  EventEmitter,
  Input,
  Output,
  computed,
  forwardRef,
  type OnChanges,
  type OnDestroy,
  type OnInit,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import {
  createAsyncActionMachine,
  createDialogMachine,
  createSwitchMachine,
  createTabsMachine,
  type AsyncActionEvent,
  type AsyncActionProps,
  type AsyncActionSnapshot,
  type DialogDismissReason,
  type DialogEvent,
  type DialogProps,
  type DialogSnapshot,
  type PresenceMode,
  type SwitchEvent,
  type SwitchProps,
  type SwitchSnapshot,
  type TabItemSpec,
  type TabsActivationMode,
  type TabsEvent,
  type TabsOrientation,
  type TabsProps,
  type TabsSnapshot,
} from '@monok-ui/core';
import {
  bindDialogDocumentEffects,
  connectAsyncButton,
  connectDialog,
  connectSwitch,
  connectTabs,
} from '@monok-ui/dom';
import type {
  SolidButtonSize,
  SolidButtonVariant,
} from '@monok-ui/design-sculpted-solid/rn';
import { createMachineSignal, type MachineSignalBridge } from './machine-signal.js';

let angularInstanceSeq = 0;

@Component({
  selector: 'mk-button',
  standalone: true,
  template: `
    <button
      type="button"
      [disabled]="parts().root.attrs['disabled']"
      [attr.aria-busy]="parts().root.attrs['aria-busy']"
      [attr.aria-disabled]="parts().root.attrs['aria-disabled']"
      [attr.data-scope]="parts().root.attrs['data-scope']"
      [attr.data-part]="parts().root.attrs['data-part']"
      [attr.data-variant]="variant"
      [attr.data-size]="size"
      [attr.data-state]="parts().root.attrs['data-state']"
      [attr.data-pressed]="parts().root.attrs['data-pressed']"
      [attr.data-disabled]="parts().root.attrs['data-disabled']"
      (pointerdown)="onPointerDown()"
      (pointerup)="onPointerUp()"
      (pointerleave)="onPointerUp()"
      (click)="onClick()"
    >
      <span data-scope="button" data-part="label"><ng-content></ng-content></span>
    </button>
  `,
})
export class MkButtonComponent implements OnInit, OnChanges, OnDestroy {
  @Input() variant: SolidButtonVariant = 'primary';
  @Input() size: SolidButtonSize = 'md';
  @Input() disabled = false;
  @Input() loading?: boolean;
  @Input() doneDurationMs = 1400;
  @Input() action?: () => void | Promise<void>;
  @Output() press = new EventEmitter<void>();

  private _bridge: MachineSignalBridge<AsyncActionSnapshot, AsyncActionEvent, AsyncActionProps> | null =
    null;

  get bridge(): MachineSignalBridge<AsyncActionSnapshot, AsyncActionEvent, AsyncActionProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(
        createAsyncActionMachine({
          disabled: this.disabled,
          pending: this.loading,
          onAction: () => {
            this.press.emit();
            return this.action?.();
          },
          onComplete: (opSeq) => {
            if (this.doneDurationMs > 0) {
              this._bridge?.send({ type: 'SCHEDULE_RESET', afterMs: this.doneDurationMs, opSeq });
            }
          },
        })
      );
    }
    return this._bridge;
  }

  readonly parts = computed(() => connectAsyncButton(this.bridge.snapshot(), this.bridge.send));

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    if (!this._bridge) return;
    this._bridge.replaceProps({
      disabled: this.disabled,
      pending: this.loading,
      onAction: () => {
        this.press.emit();
        return this.action?.();
      },
      onComplete: (opSeq) => {
        if (this.doneDurationMs > 0) {
          this._bridge?.send({ type: 'SCHEDULE_RESET', afterMs: this.doneDurationMs, opSeq });
        }
      },
    });
  }

  onPointerDown(): void {
    this.bridge.send({ type: 'PRESS_START' });
  }

  onPointerUp(): void {
    this.bridge.send({ type: 'PRESS_END' });
  }

  onClick(): void {
    this.bridge.send({ type: 'TRIGGER' });
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-switch',
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => MkSwitchComponent),
      multi: true,
    },
  ],
  template: `
    <div
      [attr.data-scope]="parts().root.attrs['data-scope']"
      [attr.data-part]="parts().root.attrs['data-part']"
      [attr.data-state]="parts().root.attrs['data-state']"
      [attr.data-disabled]="parts().root.attrs['data-disabled']"
    >
      <button
        type="button"
        role="switch"
        [disabled]="parts().track.attrs['disabled']"
        [attr.aria-checked]="parts().track.attrs['aria-checked']"
        [attr.aria-disabled]="parts().track.attrs['aria-disabled']"
        [attr.data-scope]="parts().track.attrs['data-scope']"
        [attr.data-part]="parts().track.attrs['data-part']"
        [attr.data-state]="parts().track.attrs['data-state']"
        [attr.data-pressed]="parts().track.attrs['data-pressed']"
        (pointerdown)="onPressStart()"
        (pointerup)="onPressEnd()"
        (pointerleave)="onPressEnd()"
        (blur)="onBlur()"
        (click)="toggle()"
        (keydown)="onKeyDown($event)"
      >
        <span
          aria-hidden="true"
          [attr.data-scope]="parts().thumb.attrs['data-scope']"
          [attr.data-part]="parts().thumb.attrs['data-part']"
          [attr.data-state]="parts().thumb.attrs['data-state']"
        ></span>
      </button>
      @if (label) {
        <span data-scope="switch" data-part="label" (click)="toggle()">{{ label }}</span>
      }
    </div>
  `,
})
export class MkSwitchComponent implements ControlValueAccessor, OnInit, OnChanges, OnDestroy {
  @Input() checked?: boolean;
  @Input() defaultChecked = false;
  @Input() disabled = false;
  @Input() readOnly = false;
  @Input() name?: string;
  @Input() value?: string;
  @Input() label?: string;
  @Output() checkedChange = new EventEmitter<boolean>();

  private onChangeFn: (value: boolean) => void = () => {};
  private onTouchedFn: () => void = () => {};
  private _bridge: MachineSignalBridge<SwitchSnapshot, SwitchEvent, SwitchProps> | null = null;

  private buildProps(): SwitchProps {
    return {
      checked: this.checked,
      defaultChecked: this.defaultChecked,
      disabled: this.disabled,
      readOnly: this.readOnly,
      name: this.name,
      value: this.value,
      onCheckedChange: (next) => {
        this.onChangeFn(next);
        this.checkedChange.emit(next);
      },
    };
  }

  /**
   * Lazily initializes after Angular binds `@Input()` values (`ngOnInit`) so
   * `defaultChecked` is respected without requiring a separate sync hack.
   */
  get bridge(): MachineSignalBridge<SwitchSnapshot, SwitchEvent, SwitchProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createSwitchMachine(this.buildProps()));
    }
    return this._bridge;
  }

  readonly parts = computed(() =>
    connectSwitch(this.bridge.snapshot(), this.bridge.send, {
      name: this.name,
      value: this.value,
    })
  );

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    if (!this._bridge) return;
    this._bridge.replaceProps(this.buildProps());
  }

  /**
   * Model-to-view write: uses `SYNC_EXTERNAL` so it NEVER fires `onChange` back into
   * Angular Forms and succeeds even while the control is disabled.
   */
  writeValue(value: boolean): void {
    this.bridge.send({ type: 'SYNC_EXTERNAL', value: Boolean(value) });
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (this._bridge) {
      this._bridge.replaceProps(this.buildProps());
    }
  }

  onPressStart(): void {
    this.bridge.send({ type: 'PRESS_START' });
  }

  onPressEnd(): void {
    this.bridge.send({ type: 'PRESS_END' });
  }

  onBlur(): void {
    this.bridge.send({ type: 'BLUR' });
    this.onTouchedFn();
  }

  toggle(): void {
    this.bridge.send({ type: 'TOGGLE' });
    this.onTouchedFn();
  }

  onKeyDown(event: KeyboardEvent): void {
    this.parts().track.events?.keydown?.(event);
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-dialog',
  standalone: true,
  template: `
    @if (bridge.snapshot().present) {
      <div
        [attr.data-scope]="parts().backdrop.attrs['data-scope']"
        [attr.data-part]="parts().backdrop.attrs['data-part']"
        [attr.data-state]="parts().backdrop.attrs['data-state']"
        [attr.data-phase]="parts().backdrop.attrs['data-phase']"
        (click)="onBackdropClick($event)"
      >
        <div
          role="dialog"
          aria-modal="true"
          [attr.data-scope]="parts().content.attrs['data-scope']"
          [attr.data-part]="parts().content.attrs['data-part']"
          [attr.data-state]="parts().content.attrs['data-state']"
          [attr.data-phase]="parts().content.attrs['data-phase']"
        >
          @if (title) {
            <h2 data-scope="dialog" data-part="title">{{ title }}</h2>
          }
          @if (description) {
            <p data-scope="dialog" data-part="description">{{ description }}</p>
          }
          <ng-content></ng-content>
        </div>
      </div>
    }
  `,
})
export class MkDialogComponent implements OnInit, OnChanges, OnDestroy {
  @Input() open?: boolean;
  @Input() defaultOpen = false;
  @Input() closeOnBackdrop = true;
  @Input() closeOnEscape = true;
  @Input() presenceMode: PresenceMode = 'immediate';
  @Input() title?: string;
  @Input() description?: string;
  @Output() openChange = new EventEmitter<{ open: boolean; reason?: DialogDismissReason }>();

  private readonly layerId = `mk-ng-dlg-${++angularInstanceSeq}`;
  private cleanupEffects: () => void = () => {};
  private lastBoundOpen = false;
  private _bridge: MachineSignalBridge<DialogSnapshot, DialogEvent, DialogProps> | null = null;

  private buildProps(): DialogProps {
    return {
      open: this.open,
      defaultOpen: this.defaultOpen,
      closeOnBackdrop: this.closeOnBackdrop,
      closeOnEscape: this.closeOnEscape,
      presenceMode: this.presenceMode,
      onOpenChange: (requestedOpen, reason) => {
        this.openChange.emit({ open: requestedOpen, reason });
        // Always bind document effects to ACTUAL committed `snapshot().open`,
        // never the requested close argument (preserves lock if controlled parent rejects close).
        this.syncDocumentEffects(this.bridge.snapshot().open);
      },
    };
  }

  get bridge(): MachineSignalBridge<DialogSnapshot, DialogEvent, DialogProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createDialogMachine(this.buildProps()));
    }
    return this._bridge;
  }

  readonly parts = computed(() => connectDialog(this.bridge.snapshot(), this.bridge.send));

  ngOnInit(): void {
    this.syncDocumentEffects(this.bridge.snapshot().open);
  }

  ngOnChanges(): void {
    if (!this._bridge) return;
    this._bridge.replaceProps(this.buildProps());
    this.syncDocumentEffects(this._bridge.snapshot().open);
  }

  private syncDocumentEffects(isOpen: boolean): void {
    if (isOpen === this.lastBoundOpen) return;
    this.cleanupEffects();
    this.lastBoundOpen = isOpen;
    this.cleanupEffects = bindDialogDocumentEffects({
      id: this.layerId,
      open: isOpen,
      closeOnEscape: this.closeOnEscape,
      onEscape: () => this.bridge.send({ type: 'REQUEST_CLOSE', reason: 'escape' }),
    });
  }

  onBackdropClick(event: MouseEvent): void {
    this.parts().backdrop.events?.click?.(event);
  }

  openDialog(): void {
    this.bridge.send({ type: 'OPEN' });
    this.syncDocumentEffects(this.bridge.snapshot().open);
  }

  closeDialog(reason: DialogDismissReason = 'programmatic'): void {
    this.bridge.send({ type: 'REQUEST_CLOSE', reason });
    this.syncDocumentEffects(this.bridge.snapshot().open);
  }

  ngOnDestroy(): void {
    this.cleanupEffects();
    this.lastBoundOpen = false;
    this._bridge?.destroy();
  }
}

@Component({
  selector: 'mk-tabs',
  standalone: true,
  template: `
    <div [attr.data-scope]="parts().root.attrs['data-scope']" [attr.data-part]="parts().root.attrs['data-part']">
      <div role="tablist" [attr.aria-orientation]="bridge.snapshot().orientation" data-scope="tabs" data-part="list">
        @for (item of items; track item.value) {
          <button
            type="button"
            role="tab"
            [attr.aria-selected]="bridge.snapshot().value === item.value ? 'true' : 'false'"
            [disabled]="item.disabled"
            (click)="selectTab(item.value)"
          >
            {{ item.label }}
          </button>
        }
      </div>
    </div>
  `,
})
export class MkTabsComponent implements OnInit, OnChanges, OnDestroy {
  @Input() value?: string;
  @Input() defaultValue?: string;
  @Input() items: Array<TabItemSpec & { label: string }> = [];
  @Input() orientation: TabsOrientation = 'horizontal';
  @Input() activationMode: TabsActivationMode = 'automatic';
  @Input() loop = true;
  @Output() valueChange = new EventEmitter<string>();

  private readonly baseId = `mk-ng-tabs-${++angularInstanceSeq}`;
  private _bridge: MachineSignalBridge<TabsSnapshot, TabsEvent, TabsProps> | null = null;

  private buildProps(): TabsProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      items: this.items.map(({ value, disabled }) => ({ value, disabled })),
      orientation: this.orientation,
      activationMode: this.activationMode,
      loop: this.loop,
      onValueChange: (next) => this.valueChange.emit(next),
    };
  }

  get bridge(): MachineSignalBridge<TabsSnapshot, TabsEvent, TabsProps> {
    if (!this._bridge) {
      this._bridge = createMachineSignal(createTabsMachine(this.buildProps()));
    }
    return this._bridge;
  }

  readonly parts = computed(() => connectTabs(this.bridge.snapshot(), this.bridge.send, this.baseId));

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    if (!this._bridge) return;
    this._bridge.replaceProps(this.buildProps());
  }

  selectTab(value: string): void {
    this.bridge.send({ type: 'SELECT', value });
  }

  ngOnDestroy(): void {
    this._bridge?.destroy();
  }
}
