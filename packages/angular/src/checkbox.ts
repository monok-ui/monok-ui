import { booleanAttribute, Component, computed, ContentChildren, EventEmitter, forwardRef, Input, Output, ViewChild, type AfterViewInit, type ElementRef, type QueryList } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { createCheckboxMachine, type CheckboxEvent, type CheckboxProps, type CheckboxSnapshot, type CheckedState } from '@monok-ui/core';
import { connectCheckboxField } from '@monok-ui/dom';
import { MkAfterRenderDirective, MkIconComponent, MkPartDirective, MkSlotDirective } from './internal/directives.js';
import { FieldComponent } from './internal/host.js';

/**
 * @slot label - Clickable label with markup of its own, such as a link. Shown instead of `label`.
 */
@Component({
  selector: 'mk-checkbox',
  standalone: true,
  imports: [MkAfterRenderDirective, MkIconComponent, MkPartDirective, NgTemplateOutlet],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MkCheckboxComponent), multi: true },
  ],
  host: { '[attr.required]': 'null', '[attr.value]': 'null', '[attr.disabled]': 'null' },
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    @if (parts().nativeInput; as native) {
      <input #native [mkPart]="native" />
    }
    <button #button [mkPart]="parts().toggle" (blur)="onTouched()">
      <span [mkPart]="parts().indicator"><mk-icon [name]="snapshot().indeterminate ? 'minus' : 'check'" /></span>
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
export class MkCheckboxComponent
  extends FieldComponent<CheckboxSnapshot, CheckboxEvent, CheckboxProps, CheckedState>
  implements ControlValueAccessor, AfterViewInit
{
  /** State. `indeterminate` shows a dash. Use with `[(checked)]`, or bind the component with Angular forms. */
  @Input() checked?: CheckedState;
  /** Initial state when nothing is bound. */
  @Input() defaultChecked: CheckedState = false;
  /** Blocks the checkbox and leaves it out of form submission. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Keeps the state visible but fixed. */
  @Input({ transform: booleanAttribute }) readOnly = false;
  /** Blocks form submission until checked. Needs `name`. */
  @Input({ transform: booleanAttribute }) required = false;
  /** Submitted value when checked. */
  @Input() value = 'on';
  /** Fires with the new state when the user presses it. From `indeterminate` it goes to checked. */
  @Output() readonly checkedChange = new EventEmitter<CheckedState>();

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
    connectCheckboxField(this.controlId, this.snapshot(), this.send, {
      ...this.fieldView(),
      hasLabel: this.hasLabel,
      name: this.name,
      value: this.value,
      required: this.required,
    })
  );

  /** The real button element. */
  get element(): HTMLButtonElement {
    return this.button!.nativeElement;
  }

  protected override createMachine = createCheckboxMachine;

  protected override readProps(): CheckboxProps {
    return {
      checked: this.checked,
      defaultChecked: this.defaultChecked,
      disabled: this.disabled,
      readOnly: this.readOnly,
      required: this.required,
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

  writeValue(value: CheckedState | null): void {
    this.send({ type: 'SYNC_EXTERNAL', value: value === 'indeterminate' ? value : Boolean(value) });
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.refresh();
  }

  toggle(): void {
    this.send({ type: 'TOGGLE' });
  }
}
