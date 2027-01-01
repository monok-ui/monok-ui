import { booleanAttribute, Component, computed, ContentChildren, Directive, EventEmitter, forwardRef, Input, Output, ViewChild, type AfterViewInit, type ElementRef, type QueryList, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import {
  createComboboxMachine,
  createSelectMachine,
  type ComboboxEvent,
  type ComboboxOption,
  type ComboboxProps,
  type ComboboxSnapshot,
  type FloatingAlign,
  type FloatingSide,
  type SelectEvent,
  type SelectOptionSpec,
  type SelectProps,
  type SelectSnapshot,
} from '@monok-ui/core';
import {
  createComboboxControl,
  createSelectControl,
  type FieldView,
  type PopupOptions,
} from '@monok-ui/dom';
import { injectMessages, injectTheme } from './theme.js';
import { AfterRenderDirective, Icon, PartDirective, PopupDirective, PortalDirective, SlotDirective, type MkSlotContext } from './directives.js';
import { FieldComponent } from './host.js';

export interface SelectItem extends SelectOptionSpec {
  /** Second line under the label. */
  description?: string;
}

export interface ComboboxItem extends ComboboxOption {
  /** Second line under the label. */
  description?: string;
}

const NO_CLOSE = () => {};

/** What Select and Combobox have in common. */
@Directive()
abstract class ListFieldComponent<TSnapshot extends { open: boolean }, TEvent, TProps>
  extends FieldComponent<TSnapshot, TEvent, TProps, string>
  implements ControlValueAccessor, AfterViewInit
{
  /** Chosen value. Use with `[(value)]`, or bind the component with Angular forms. */
  @Input() value?: string;
  /** Initial value when nothing is bound. */
  @Input() defaultValue?: string;
  /** Open state. Use with `[(open)]`. */
  @Input() open?: boolean;
  /** Opens the list on first render. */
  @Input({ transform: booleanAttribute }) defaultOpen = false;
  /** Error text below the field. Also marks the field invalid. */
  @Input() error?: string;
  /** Marks the field invalid without an error message. */
  @Input({ transform: booleanAttribute }) invalid = false;
  /** Announces the field as required. */
  @Input({ transform: booleanAttribute }) required = false;
  /** Text shown before a value is chosen. Defaults to a built-in text. */
  @Input() placeholder?: string;
  /** Blocks the field and leaves it out of form submission. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Preferred side. Flips when there is no room. */
  @Input() side: FloatingSide = 'bottom';
  /** Alignment along the field. */
  @Input() align: FloatingAlign = 'start';
  /** Fires with the chosen value. In `mk-combobox` it is an empty string once the field is cleared. */
  @Output() readonly valueChange = new EventEmitter<string>();
  /** Fires when the list opens or closes. */
  @Output() readonly openChange = new EventEmitter<boolean>();

  @ContentChildren(SlotDirective) protected slots?: QueryList<SlotDirective>;
  protected readonly messages = injectMessages();
  private revealed: unknown[] = [];

  protected abstract closeEvent: TEvent;
  protected abstract syncEvent(value: string | null): TEvent;
  protected abstract anchor(): HTMLElement | null;
  protected abstract revealKey(): unknown[];
  protected abstract reveal(): void;

  protected get iconSlot(): SlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkGlassSlot === 'icon');
  }

  protected iconContext(item: unknown): MkSlotContext {
    return { item, close: NO_CLOSE };
  }

  protected listView(): FieldView {
    return {
      ...this.fieldView(),
      hasError: Boolean(this.error),
      invalid: this.invalid,
      required: this.required,
    };
  }

  protected readonly popup = (): PopupOptions => ({
    id: `${this.controlId}-list`,
    kind: 'listbox',
    open: this.bridge.snapshot().open,
    anchor: this.anchor(),
    placement: { side: this.side, align: this.align, sideOffset: 6, matchWidth: true },
    onRequestClose: () => this.send(this.closeEvent),
  });

  protected readonly changeValue = (next: string): void => {
    this.onModelChange(next);
    this.valueChange.emit(next);
  };

  protected readonly changeOpen = (open: boolean): void => {
    if (!open) this.onTouched();
    this.openChange.emit(open);
  };

  ngAfterViewInit(): void {
    this.watchReset(() => {
      if (this.value === undefined) this.send(this.syncEvent(this.defaultValue ?? null));
    });
  }

  protected override onRendered(): void {
    const key = this.revealKey();
    if (key.every((value, index) => value === this.revealed[index])) return;
    this.revealed = key;
    this.reveal();
  }

  writeValue(value: string | null): void {
    this.send(this.syncEvent(value || null));
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.refresh();
  }
}

/**
 * @slot {{ item: SelectItem }} icon - Icon before the label of each option and of the chosen one.
 */
@Component({
  selector: 'mk-glass-select',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective, PopupDirective, PortalDirective, NgTemplateOutlet],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Select), multi: true },
  ],
  host: {
    'data-scope': 'select',
    'data-part': 'root',
    class: 'mk-glass mk-glass-select',
    '[attr.data-mode]': '__mkTheme().mode',
    '[attr.data-preset]': '__mkTheme().preset',
    '[attr.placeholder]': 'null',
    '[attr.required]': 'null',
    '[attr.disabled]': 'null',
  },
  template: `
    <ng-container [mkGlassAfterRender]="afterRender" />
    @if (label) {
      <label [mkGlassPart]="parts().label">{{ label }}</label>
    }
    <button #trigger [mkGlassPart]="parts().trigger">
      <span data-scope="select" data-part="value" class="mk-glass-select-value">
        @if (selected ? iconSlot : undefined; as slot) {
          <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="iconContext(selected)" />
        }
        <span>{{ selected?.label ?? placeholder ?? messages().selectPlaceholder }}</span>
      </span>
      <span data-scope="select" data-part="chevron" class="mk-glass-select-chevron"><mk-glass-icon name="chevron" /></span>
    </button>
    @if (name) {
      <input type="hidden" [name]="name" [value]="snapshot().value ?? ''" [disabled]="disabled" />
    }
    @if (error) {
      <span [mkGlassPart]="parts().error">{{ error }}</span>
    }
    @if (description) {
      <span [mkGlassPart]="parts().description">{{ description }}</span>
    }
    @if (snapshot().present) {
      <div #list mkGlassPortal [mkGlassPart]="parts().listbox" [mkGlassPopup]="popup">
        @for (item of items; track item.value; let index = $index) {
          <div [mkGlassPart]="options()[index]!">
            @if (iconSlot; as slot) {
              <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="iconContext(item)" />
            }
            <span data-scope="field" data-part="text" class="mk-glass-field-text">
              <span>{{ item.label }}</span>
              @if (item.description) {
                <span data-scope="field" data-part="description" class="mk-glass-field-description">{{ item.description }}</span>
              }
            </span>
            <span data-scope="select" data-part="check" class="mk-glass-select-check">
              @if (item.value === snapshot().value) {
                <mk-glass-icon name="check" />
              }
            </span>
          </div>
        }
      </div>
    }
  `,
})
export class Select extends ListFieldComponent<SelectSnapshot, SelectEvent, SelectProps> {
  protected readonly __mkTheme = injectTheme();
  /** Options to choose from. */
  @Input() items: SelectItem[] = [];

  @ViewChild('trigger', { static: true }) private trigger?: ElementRef<HTMLButtonElement>;
  @ViewChild('list') private list?: ElementRef<HTMLElement>;
  private readonly control = computed(() => {
    this.inputs();
    return this.controlId;
  });
  private readonly behavior = computed(() =>
    createSelectControl({
      id: this.control(),
      send: this.send,
      getSnapshot: () => this.bridge.snapshot(),
    })
  );

  protected readonly parts = computed(() =>
    this.behavior().connect(this.snapshot(), { ...this.listView(), items: this.items })
  );
  protected readonly options = computed(() =>
    this.items.map((_, index) => this.parts().getOption(index))
  );

  protected get selected(): SelectItem | undefined {
    const { value } = this.snapshot();
    return this.items.find((item) => item.value === value);
  }

  /** The real button element. */
  get element(): HTMLButtonElement {
    return this.trigger!.nativeElement;
  }

  protected override createMachine = createSelectMachine;
  protected override closeEvent: SelectEvent = { type: 'CLOSE' };

  protected override readProps(): SelectProps {
    return {
      items: this.items,
      value: this.value,
      defaultValue: this.defaultValue,
      open: this.open,
      defaultOpen: this.defaultOpen,
      disabled: this.disabled,
      onValueChange: this.changeValue,
      onOpenChange: this.changeOpen,
    };
  }

  protected override syncEvent(value: string | null): SelectEvent {
    return { type: 'SYNC_EXTERNAL', value };
  }

  protected override anchor(): HTMLElement | null {
    return this.trigger?.nativeElement ?? null;
  }

  protected override revealKey(): unknown[] {
    const { open, highlightedValue } = this.bridge.snapshot();
    return [open, highlightedValue];
  }

  protected override reveal(): void {
    this.behavior().reveal(this.bridge.snapshot(), this.items, this.list?.nativeElement ?? null);
  }
}

/**
 * @slot {{ item: ComboboxItem }} icon - Icon before the label of each option.
 */
@Component({
  selector: 'mk-glass-combobox',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective, PopupDirective, PortalDirective, NgTemplateOutlet],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => Combobox), multi: true },
  ],
  host: {
    'data-scope': 'combobox',
    'data-part': 'root',
    class: 'mk-glass mk-glass-combobox',
    '[attr.data-mode]': '__mkTheme().mode',
    '[attr.data-preset]': '__mkTheme().preset',
    '[attr.placeholder]': 'null',
    '[attr.required]': 'null',
    '[attr.disabled]': 'null',
  },
  template: `
    <ng-container [mkGlassAfterRender]="afterRender" />
    @if (label) {
      <label [mkGlassPart]="parts().label">{{ label }}</label>
    }
    <div #field [mkGlassPart]="parts().field">
      <input #input [mkGlassPart]="parts().input" />
      @if (snapshot().inputValue && !disabled) {
        <button [mkGlassPart]="parts().clearTrigger"><mk-glass-icon name="close" /></button>
      }
      <button [mkGlassPart]="parts().toggleTrigger"><mk-glass-icon name="chevron" /></button>
    </div>
    @if (name) {
      <input type="hidden" [name]="name" [value]="snapshot().value ?? ''" [disabled]="disabled" />
    }
    @if (error) {
      <span [mkGlassPart]="parts().error">{{ error }}</span>
    }
    @if (description) {
      <span [mkGlassPart]="parts().description">{{ description }}</span>
    }
    @if (snapshot().open) {
      <div #panel mkGlassPortal [mkGlassPart]="parts().panel" [mkGlassPopup]="popup">
        <div [mkGlassPart]="parts().listbox">
          @for (item of visible(); track item.value; let index = $index) {
            <div [mkGlassPart]="options()[index]!">
              @if (iconSlot; as slot) {
                <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="iconContext(item)" />
              }
              <span data-scope="field" data-part="text" class="mk-glass-field-text">
                <span>{{ item.label }}</span>
                @if (item.description) {
                  <span data-scope="field" data-part="description" class="mk-glass-field-description">{{ item.description }}</span>
                }
              </span>
              <span data-scope="select" data-part="check" class="mk-glass-select-check">
                @if (item.value === snapshot().value) {
                  <mk-glass-icon name="check" />
                }
              </span>
            </div>
          }
        </div>
        <div [mkGlassPart]="parts().empty">{{ visible().length === 0 ? (emptyLabel ?? messages().noResults) : '' }}</div>
      </div>
    }
  `,
})
export class Combobox extends ListFieldComponent<
  ComboboxSnapshot,
  ComboboxEvent,
  ComboboxProps
> {
  protected readonly __mkTheme = injectTheme();
  /** Options to search. `keywords` match without being shown. */
  @Input() items: ComboboxItem[] = [];
  /** Search text. Use with `[(inputValue)]`. */
  @Input() inputValue?: string;
  /** Shown when nothing matches. */
  @Input() emptyLabel?: string;
  /** Fires with the search text while the user types, and when choosing, clearing or closing replaces it. */
  @Output() readonly inputValueChange = new EventEmitter<string>();

  @ViewChild('field', { static: true }) private field?: ElementRef<HTMLElement>;
  @ViewChild('input', { static: true }) private input?: ElementRef<HTMLInputElement>;
  @ViewChild('panel') private panel?: ElementRef<HTMLElement>;
  private readonly control = computed(() => {
    this.inputs();
    return this.controlId;
  });
  private readonly behavior = computed(() =>
    createComboboxControl({
      id: this.control(),
      send: this.send,
      getInput: () => this.input?.nativeElement ?? null,
      getSnapshot: () => this.bridge.snapshot(),
    })
  );

  protected readonly parts = computed(() =>
    this.behavior().connect(this.snapshot(), {
      ...this.listView(),
      placeholder: this.placeholder ?? this.messages().comboboxPlaceholder,
      clearLabel: this.messages().clear,
      toggleLabel: this.messages().showOptions,
    })
  );
  protected readonly visible = computed<ComboboxItem[]>(() =>
    this.snapshot().filteredItems.map(
      (option) => this.items.find((item) => item.value === option.value) ?? option
    )
  );
  protected readonly options = computed(() =>
    this.visible().map((_, index) => this.parts().getOption(index))
  );

  /** The real input element. */
  get element(): HTMLInputElement {
    return this.input!.nativeElement;
  }

  protected override createMachine = createComboboxMachine;
  protected override closeEvent: ComboboxEvent = { type: 'CLOSE' };

  protected override readProps(): ComboboxProps {
    return {
      items: this.items,
      value: this.value,
      defaultValue: this.defaultValue,
      inputValue: this.inputValue,
      open: this.open,
      defaultOpen: this.defaultOpen,
      disabled: this.disabled,
      onValueChange: this.changeValue,
      onInputValueChange: (text) => this.inputValueChange.emit(text),
      onOpenChange: this.changeOpen,
    };
  }

  protected override syncEvent(value: string | null): ComboboxEvent {
    return { type: 'SYNC_EXTERNAL', value };
  }

  protected override anchor(): HTMLElement | null {
    return this.field?.nativeElement ?? null;
  }

  protected override revealKey(): unknown[] {
    const { open, highlightedValue } = this.bridge.snapshot();
    return [open, highlightedValue];
  }

  protected override reveal(): void {
    this.behavior().reveal(this.bridge.snapshot(), this.panel?.nativeElement ?? null);
  }
}
