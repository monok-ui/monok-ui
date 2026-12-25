import {
  Component,
  EventEmitter,
  Input,
  Output,
  computed,
  forwardRef,
  type OnChanges,
  type OnDestroy,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import {
  createButtonMachine,
  createDialogMachine,
  createSwitchMachine,
  type ButtonSize,
  type ButtonVariant,
  type DialogDismissReason,
} from '@monok-ui/core';
import {
  bindDialogDocumentEffects,
  connectButton,
  connectDialog,
  connectSwitch,
} from '@monok-ui/dom';
import { createMachineSignal } from './machine-signal.js';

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
      [attr.data-variant]="parts().root.attrs['data-variant']"
      [attr.data-size]="parts().root.attrs['data-size']"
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
export class MkButtonComponent implements OnChanges, OnDestroy {
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'md';
  @Input() disabled = false;
  @Input() loading?: boolean;
  @Input() doneDurationMs = 1400;
  @Output() press = new EventEmitter<void>();

  readonly bridge = createMachineSignal(
    createButtonMachine({
      variant: this.variant,
      size: this.size,
      disabled: this.disabled,
      loading: this.loading,
      doneDurationMs: this.doneDurationMs,
      onPress: () => this.press.emit(),
    })
  );

  readonly parts = computed(() => connectButton(this.bridge.snapshot(), this.bridge.send));

  ngOnChanges(): void {
    this.bridge.syncProps({
      variant: this.variant,
      size: this.size,
      disabled: this.disabled,
      loading: this.loading,
      doneDurationMs: this.doneDurationMs,
    });
  }

  onPointerDown(): void {
    this.bridge.send({ type: 'PRESS_START' });
  }

  onPointerUp(): void {
    this.bridge.send({ type: 'PRESS_END' });
  }

  onClick(): void {
    this.bridge.send({ type: 'PRESS' });
  }

  ngOnDestroy(): void {
    this.bridge.destroy();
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
export class MkSwitchComponent implements ControlValueAccessor, OnChanges, OnDestroy {
  @Input() checked?: boolean;
  @Input() defaultChecked = false;
  @Input() disabled = false;
  @Input() readOnly = false;
  @Input() label?: string;
  @Output() checkedChange = new EventEmitter<boolean>();

  private onChangeFn: (value: boolean) => void = () => {};
  private onTouchedFn: () => void = () => {};

  readonly bridge = createMachineSignal(
    createSwitchMachine({
      checked: this.checked,
      defaultChecked: this.defaultChecked,
      disabled: this.disabled,
      readOnly: this.readOnly,
      onCheckedChange: (next) => {
        this.onChangeFn(next);
        this.checkedChange.emit(next);
      },
    })
  );

  readonly parts = computed(() => connectSwitch(this.bridge.snapshot(), this.bridge.send));

  ngOnChanges(): void {
    this.bridge.syncProps({
      checked: this.checked,
      disabled: this.disabled,
      readOnly: this.readOnly,
    });
  }

  writeValue(value: boolean): void {
    this.bridge.send({ type: 'SET', value: Boolean(value) });
  }

  registerOnChange(fn: (value: boolean) => void): void {
    this.onChangeFn = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouchedFn = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.bridge.syncProps({ disabled: isDisabled });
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
    this.bridge.destroy();
  }
}

@Component({
  selector: 'mk-dialog',
  standalone: true,
  template: `
    @if (bridge.snapshot().open) {
      <div
        [attr.data-scope]="parts().backdrop.attrs['data-scope']"
        [attr.data-part]="parts().backdrop.attrs['data-part']"
        [attr.data-state]="parts().backdrop.attrs['data-state']"
        (click)="onBackdropClick($event)"
      >
        <div
          role="dialog"
          aria-modal="true"
          [attr.data-scope]="parts().content.attrs['data-scope']"
          [attr.data-part]="parts().content.attrs['data-part']"
          [attr.data-state]="parts().content.attrs['data-state']"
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
export class MkDialogComponent implements OnChanges, OnDestroy {
  @Input() open?: boolean;
  @Input() defaultOpen = false;
  @Input() closeOnBackdrop = true;
  @Input() closeOnEscape = true;
  @Input() title?: string;
  @Input() description?: string;
  @Output() openChange = new EventEmitter<{ open: boolean; reason?: DialogDismissReason }>();

  private cleanupEffects: () => void = () => {};

  readonly bridge = createMachineSignal(
    createDialogMachine({
      open: this.open,
      defaultOpen: this.defaultOpen,
      closeOnBackdrop: this.closeOnBackdrop,
      closeOnEscape: this.closeOnEscape,
      onOpenChange: (open, reason) => {
        this.openChange.emit({ open, reason });
        this.syncDocumentEffects(open);
      },
    })
  );

  readonly parts = computed(() => connectDialog(this.bridge.snapshot(), this.bridge.send));

  ngOnChanges(): void {
    this.bridge.syncProps({
      open: this.open,
      closeOnBackdrop: this.closeOnBackdrop,
      closeOnEscape: this.closeOnEscape,
    });
    this.syncDocumentEffects(this.bridge.snapshot().open);
  }

  private syncDocumentEffects(isOpen: boolean): void {
    this.cleanupEffects();
    this.cleanupEffects = bindDialogDocumentEffects(isOpen, () =>
      this.bridge.send({ type: 'CLOSE', reason: 'escape' })
    );
  }

  onBackdropClick(event: MouseEvent): void {
    this.parts().backdrop.events?.click?.(event);
  }

  openDialog(): void {
    this.bridge.send({ type: 'OPEN' });
  }

  closeDialog(reason: DialogDismissReason = 'programmatic'): void {
    this.bridge.send({ type: 'CLOSE', reason });
  }

  ngOnDestroy(): void {
    this.cleanupEffects();
    this.bridge.destroy();
  }
}
