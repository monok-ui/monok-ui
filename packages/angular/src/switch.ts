import { booleanAttribute, Component, computed, ContentChildren, EventEmitter, forwardRef, Input, Output, ViewChild, type AfterViewInit, type ElementRef, type QueryList } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { createSwitchMachine, type SwitchEvent, type SwitchProps, type SwitchSnapshot } from '@monok-ui/core';
import { connectSwitchField } from '@monok-ui/dom';
import { MkAfterRenderDirective, MkPartDirective, MkSlotDirective } from './internal/directives.js';
import { FieldComponent } from './internal/host.js';

/**
 * @slot label - Clickable label with markup of its own, such as a link. Shown instead of `label`.
 */
@Component({
  selector: 'mk-switch',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective, NgTemplateOutlet],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MkSwitchComponent), multi: true },
  ],
  host: { '[attr.value]': 'null', '[attr.disabled]': 'null' },
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    @if (parts().nativeInput; as native) {
      <input #native [mkPart]="native" />
    }
    <button #button [mkPart]="parts().toggle" (blur)="onTouched()">
      <span [mkPart]="parts().indicator"></span>
    </button>
    @if (hasLabel || description) {
      <span [mkPart]="parts().text">
        @if (hasLabel) {
          <label [mkPart]="parts().label">
            @if (labelSlot; as slot) {
              <ng-container [ngTemplateOutlet]="slot.template" />
            } @else {
              {{ label }}
            }
          </label>
        }
        @if (description) {
          <span [mkPart]="parts().description">{{ description }}</span>
        }
      </span>
    }
  `,
})
export class MkSwitchComponent
  extends FieldComponent<SwitchSnapshot, SwitchEvent, SwitchProps, boolean>
  implements ControlValueAccessor, AfterViewInit
{
  /** State. Use with `[(checked)]`, or bind the component with Angular forms. */
  @Input() checked?: boolean;
  /** Initial state when nothing is bound. */
  @Input() defaultChecked: boolean = false;
  /** Blocks the switch and leaves it out of form submission. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Keeps the state visible but fixed. */
  @Input({ transform: booleanAttribute }) readOnly = false;
  /** Submitted value when on. */
  @Input() value = 'on';
  /** Fires with the new state when the user turns it on or off. */
  @Output() readonly checkedChange = new EventEmitter<boolean>();

  @ContentChildren(MkSlotDirective) private slots?: QueryList<MkSlotDirective>;
  @ViewChild('button', { static: true }) private button?: ElementRef<HTMLButtonElement>;
  @ViewChild('native') private native?: ElementRef<HTMLInputElement>;

  protected get labelSlot(): MkSlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkSlot === 'label');
  }

  protected get hasLabel(): boolean {
    return Boolean(this.label || this.labelSlot);
  }

  protected readonly parts = computed(() =>
    connectSwitchField(this.controlId, this.snapshot(), this.send, {
      ...this.fieldView(),
      hasLabel: this.hasLabel,
      name: this.name,
      value: this.value,
    })
  );

  /** The real button element. */
  get element(): HTMLButtonElement {
    return this.button!.nativeElement;
  }

  protected override createMachine = createSwitchMachine;

  protected override readProps(): SwitchProps {
    return {
      checked: this.checked,
      defaultChecked: this.defaultChecked,
      disabled: this.disabled,
      readOnly: this.readOnly,
      onCheckedChange: (next) => {
        this.onModelChange(next);
        this.onTouched();
        this.checkedChange.emit(next);
      },
    };
  }

  ngAfterContentInit(): void {
    // The label slot is known only now, and it decides how the control is named.
    this.refresh();
  }

  protected override onRendered(): void {
    this.applyRoot(this.parts().root);
  }

  ngAfterViewInit(): void {
    this.watchReset(() => {
      if (this.checked === undefined) {
        this.send({ type: 'SYNC_EXTERNAL', value: this.defaultChecked });
      }
      if (this.native) this.native.nativeElement.checked = this.bridge.snapshot().checked === true;
    });
  }

  writeValue(value: boolean | null): void {
    this.send({ type: 'SYNC_EXTERNAL', value: Boolean(value) });
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.refresh();
  }

  toggle(): void {
    this.send({ type: 'TOGGLE' });
  }
}
