import { booleanAttribute, Component, computed, EventEmitter, Input, numberAttribute, Output, ViewChild, type ElementRef } from '@angular/core';
import { createAsyncActionMachine, type AsyncActionEvent, type AsyncActionProps, type AsyncActionSnapshot } from '@monok-ui/core';
import { connectActionButton, reportUnhandledError } from '@monok-ui/dom';
import type { ButtonSize as SolidButtonSize, ButtonVariant as SolidButtonVariant } from './types.js';
import { PartDirective } from './directives.js';
import { MachineComponent } from '@monok-ui/adapters/angular';

@Component({
  selector: 'mk-solid-button',
  standalone: true,
  imports: [PartDirective],
  host: {
    style: 'display: inline-flex',
    '[attr.type]': 'null',
    '[attr.disabled]': 'null',
    '[attr.aria-label]': 'null',
  },
  template: `
    <button
      #button
      [mkSolidPart]="parts().root"
      [attr.data-variant]="variant"
      [attr.data-size]="size"
      [attr.aria-label]="ariaLabel"
      (click)="onClick($event)"
    >
      @if (snapshot().pending) {
        <span [mkSolidPart]="parts().spinner"></span>
      }
      <span [mkSolidPart]="parts().label">
        <span [style.display]="parts().content === 'default' ? 'contents' : 'none'"><ng-content /></span>
        @if (parts().content === 'loading') {
          {{ loadingLabel }}
        }
        @if (parts().content === 'done') {
          {{ doneLabel }}
        }
      </span>
    </button>
  `,
})
export class Button extends MachineComponent<
  AsyncActionSnapshot,
  AsyncActionEvent,
  AsyncActionProps
> {
  /** Visual weight. Use one `primary` per view. */
  @Input() variant: SolidButtonVariant = 'primary';
  /** Control height: 30, 36 or 44 pixels. */
  @Input() size: SolidButtonSize = 'md';
  /** Submits or resets the form around it when set. */
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  /** Blocks the button. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Runs on click. Return a promise and the button shows a spinner until it settles. */
  @Input() action?: () => void | Promise<void>;
  /** Shows the spinner and blocks clicks. Overrides the state tracked from `action`. */
  @Input() loading?: boolean;
  /** Replaces the label while loading. By default the label's width is kept. */
  @Input() loadingLabel?: string;
  /** Shown briefly after the `action` promise resolves. */
  @Input() doneLabel?: string;
  /** How long `doneLabel` stays visible, in milliseconds. */
  @Input({ transform: numberAttribute }) doneDurationMs = 1400;
  /** Called when `action` throws or rejects. Without it the error is reported globally. */
  @Input() onError?: (error: unknown) => void;
  /** Name for screen readers, needed when the button shows only an icon. */
  @Input('aria-label') ariaLabel?: string;
  /** Fires on click, right before `action` runs. A disabled or loading button does not fire it. */
  @Output() readonly press = new EventEmitter<void>();
  /** Fires after the `action` promise resolves. */
  @Output() readonly complete = new EventEmitter<void>();

  @ViewChild('button', { static: true }) private button?: ElementRef<HTMLButtonElement>;

  protected readonly parts = computed(() =>
    connectActionButton(this.snapshot(), this.send, {
      type: this.type,
      hasLoadingLabel: Boolean(this.loadingLabel),
      hasDoneLabel: Boolean(this.doneLabel),
    })
  );

  /** The real button element. */
  get element(): HTMLButtonElement {
    return this.button!.nativeElement;
  }

  protected override createMachine = createAsyncActionMachine;

  protected override readProps(): AsyncActionProps {
    return {
      disabled: this.disabled,
      pending: this.loading,
      onAction: () => {
        this.press.emit();
        return this.action?.();
      },
      onComplete: (opSeq) => {
        this.complete.emit();
        this.send({
          type: 'SCHEDULE_RESET',
          afterMs: this.doneLabel ? this.doneDurationMs : 0,
          opSeq,
        });
      },
      onError: (error) => (this.onError ?? reportUnhandledError)(error),
    };
  }

  onClick(event?: Event): void {
    if (!this.bridge.snapshot().interactive) {
      event?.preventDefault();
      event?.stopPropagation();
      return;
    }
    this.send({ type: 'TRIGGER' });
  }
}
