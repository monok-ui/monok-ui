import { booleanAttribute, Component, computed, ContentChildren, EventEmitter, forwardRef, Input, Output, ViewChild, type AfterViewInit, type ElementRef, type QueryList } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { createSwitchMachine, type SwitchEvent, type SwitchProps, type SwitchSnapshot } from '@monok-ui/core';
import { connectSwitchField } from '@monok-ui/dom';
import { AfterRenderDirective, PartDirective, SlotDirective } from './directives.js';
import { FieldComponent } from './host.js';

/**
 * @slot label - Clickable label with markup of its own, such as a link. Shown instead of `label`.
 */
@Component({
  selector: 'mk-solid-switch',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective, NgTemplateOutlet],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Switch), multi: true },
  ],
  host: { '[attr.value]': 'null', '[attr.disabled]': 'null' },
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    @if (parts().nativeInput; as native) {
      <input #native [mkSolidPart]="native" />
    }
    <button #button [mkSolidPart]="parts().toggle" (blur)="onTouched()">
      <span [mkSolidPart]="parts().indicator"></span>
    </button>
    @if (hasLabel || description) {
      <span [mkSolidPart]="parts().text">
        @if (hasLabel) {
          <label [mkSolidPart]="parts().label">
            @if (labelSlot; as slot) {
              <ng-container [ngTemplateOutlet]="slot.template" />
            } @else {
              {{ label }}
            }
          </label>
        }
        @if (description) {
          <span [mkSolidPart]="parts().description">{{ description }}</span>
        }
      </span>
    }
  `,
})
export class Switch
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

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  @ViewChild('button', { static: true }) private button?: ElementRef<HTMLButtonElement>;
  @ViewChild('native') private native?: ElementRef<HTMLInputElement>;

  protected get labelSlot(): SlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkSolidSlot === 'label');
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
