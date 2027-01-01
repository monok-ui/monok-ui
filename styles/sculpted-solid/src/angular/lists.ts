import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  ContentChildren,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  Output,
  QueryList,
  signal,
  ViewChild,
  type AfterViewInit,
  type OnChanges,
  type OnDestroy,
} from '@angular/core';
import {
  createReorderMachine,
  type ReorderEvent,
  type ReorderProps,
  type ReorderSnapshot,
} from '@monok-ui/core';
import {
  attachReorderDrag,
  connectColorWell,
  connectReorderList,
  DEFAULT_COLOR_SWATCHES,
  normalizeHexColor,
} from '@monok-ui/dom';
import { MONOK_I18N } from './theme.js';
import { PartDirective, SlotDirective, TriggerDirective, Icon } from './directives.js';
import { MachineComponent } from '@monok-ui/adapters/angular';
import { Popover } from './popups.js';

/* ReorderList */

export interface ReorderListItem {
  /** Identifies the row. */
  id: string;
  /** Main text of the row. */
  label: string;
  /** Smaller text under the label. */
  description?: string;
  /** Text at the start, such as an emoji. For a real icon, use the `item` template. */
  icon?: string;
  /** Shows the row, but it cannot be moved. */
  disabled?: boolean;
}

/**
 * @slot {{ item: ReorderListItem; index: number }} item - Content of a row, in place of its icon and texts.
 */
@Component({
  selector: 'mk-solid-reorder-list',
  standalone: true,
  imports: [PartDirective, NgTemplateOutlet, Icon],
  host: { '[attr.aria-label]': 'null' },
  template: `
    <div [mkSolidPart]="parts().root">
      <p [mkSolidPart]="parts().instructions">{{ instructionsText() }}</p>
      <ul #listEl [mkSolidPart]="parts().list">
        @for (row of snapshot().items; track row.id; let i = $index) {
          @if (itemFor(row.id); as item) {
            <li [mkSolidPart]="parts().getItem(row)">
              <div [mkSolidPart]="parts().getContent()">
                @if (itemSlot(); as slot) {
                  <ng-container
                    [ngTemplateOutlet]="slot.template"
                    [ngTemplateOutletContext]="{ item: item, index: i, close: noop }"
                  />
                } @else {
                  @if (item.icon) {
                    <span [mkSolidPart]="parts().getIcon()">{{ item.icon }}</span>
                  }
                  <span [mkSolidPart]="parts().getText()">
                    <span [mkSolidPart]="parts().getLabel()">{{ item.label }}</span>
                    @if (item.description) {
                      <span [mkSolidPart]="parts().getDescription()">{{ item.description }}</span>
                    }
                  </span>
                }
              </div>
              <button [mkSolidPart]="parts().getMove(row, -1)">
                <mk-solid-icon name="grip" />
              </button>
              <button [mkSolidPart]="parts().getMove(row, 1)">
                <mk-solid-icon name="sortAsc" />
              </button>
              <button [mkSolidPart]="parts().getGrip(row)">
                <mk-solid-icon name="sortDesc" />
              </button>
            </li>
          }
        }
      </ul>
      <div [mkSolidPart]="parts().announcer">{{ snapshot().announcement }}</div>
    </div>
  `,
})
export class ReorderList
  extends MachineComponent<ReorderSnapshot, ReorderEvent, ReorderProps>
  implements AfterViewInit, OnDestroy
{
  /** Ordered items displayed as draggable rows. */
  @Input({ required: true }) items: readonly ReorderListItem[] = [];
  /** Disables dragging and keyboard reordering. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Accessible name for the list. */
  @Input('aria-label') ariaLabel?: string;
  /** Fires with all ids in their new order after a drag, a keyboard drop, or a press on an arrow button. */
  @Output() readonly reorder = new EventEmitter<string[]>();

  @ViewChild('listEl') private listRef?: ElementRef<HTMLElement>;
  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;

  protected readonly noop = () => {};
  private readonly i18n = inject(MONOK_I18N);
  private dragController: ReturnType<typeof attachReorderDrag> | null = null;

  protected readonly instructionsText = computed(() => this.i18n().messages.reorderInstructions);
  protected readonly parts = computed(() => {
    this.inputs();
    const { messages, t } = this.i18n();
    return connectReorderList(this.snapshot(), this.send, {
      label: this.ariaLabel ?? messages.actions,
      instructionsId: `${this.uid}-instructions`,
      gripLabel: (itemLabel) => t('reorderGrip', { label: itemLabel }),
      moveUpLabel: (itemLabel) => `${messages.moveUp}: ${itemLabel}`,
      moveDownLabel: (itemLabel) => `${messages.moveDown}: ${itemLabel}`,
    });
  });

  protected override createMachine = createReorderMachine;

  protected override readProps(): ReorderProps {
    return {
      items: this.items.map(({ id, label, disabled }) => ({ id, label, disabled })),
      disabled: this.disabled,
      messages: this.i18n().messages,
      onReorder: (ids) => this.reorder.emit(ids),
    };
  }

  protected itemFor(id: string): ReorderListItem | undefined {
    return this.items.find((item) => item.id === id);
  }

  protected itemSlot(): SlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkSolidSlot === 'item');
  }

  ngAfterViewInit(): void {
    if (!this.listRef) return;
    this.dragController = attachReorderDrag(this.listRef.nativeElement, {
      isDisabled: () => this.disabled,
      onMove: (id, toIndex) => {
        this.send({ type: 'PICK_UP', id });
        this.send({ type: 'MOVE_TO', index: toIndex });
        this.send({ type: 'DROP' });
      },
    });
  }

  override ngOnDestroy(): void {
    this.dragController?.destroy();
    this.dragController = null;
    super.ngOnDestroy();
  }
}

/* ColorWell */

@Component({
  selector: 'mk-solid-color-well',
  standalone: true,
  imports: [PartDirective, Popover, SlotDirective, TriggerDirective],
  template: `
    @if (disabled) {
      <button [mkSolidPart]="parts().trigger">
        <span [mkSolidPart]="parts().ring">
          <span [mkSolidPart]="parts().swatchPreview" [style.background-color]="currentValue()"></span>
        </span>
      </button>
    } @else {
      <mk-solid-popover [aria-label]="resolvedLabel()">
        <button mkSolidTrigger [mkSolidPart]="parts().trigger">
          <span [mkSolidPart]="parts().ring">
            <span [mkSolidPart]="parts().swatchPreview" [style.background-color]="currentValue()"></span>
          </span>
        </button>
        <ng-template mkSolidSlot="content">
          <div [mkSolidPart]="parts().panel">
            <div [mkSolidPart]="parts().grid">
              @for (hex of parts().normalizedSwatches; track hex + '-' + $index; let i = $index) {
                <button [mkSolidPart]="parts().getSwatch(hex, i)" [style.background-color]="hex"></button>
              }
            </div>
            <div [mkSolidPart]="parts().customRow">
              <label [mkSolidPart]="parts().customLabel">
                <span>{{ customLabelText() }}</span>
                <input [mkSolidPart]="parts().customInput" />
              </label>
            </div>
          </div>
        </ng-template>
      </mk-solid-popover>
    }
  `,
})
export class ColorWell implements OnChanges {
  /** Controlled hex color (`#RRGGBB`). */
  @Input() value?: string;
  /** Initial hex color when uncontrolled. */
  @Input() defaultValue = '#007AFF';
  /** Accessible name for the color well and swatch radio group. */
  @Input() label?: string;
  /** Preset hex colors displayed inside the popover grid. */
  @Input() swatches: readonly string[] = DEFAULT_COLOR_SWATCHES;
  /** Disables opening the picker. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Fires with the color as an uppercase `#RRGGBB` string when the user picks another one. */
  @Output() readonly valueChange = new EventEmitter<string>();

  private readonly i18n = inject(MONOK_I18N);
  private readonly inputs = signal(0);
  private readonly innerValue = signal('#007AFF');
  private initializedDefault = false;

  protected readonly currentValue = computed(() => {
    this.inputs();
    return this.value !== undefined ? normalizeHexColor(this.value) : this.innerValue();
  });

  protected readonly resolvedLabel = computed(() => {
    this.inputs();
    return this.label ?? this.i18n().messages.chooseColor;
  });

  protected readonly customLabelText = computed(() => this.i18n().messages.customColor);

  protected readonly parts = computed(() => {
    this.inputs();
    const { messages, direction } = this.i18n();
    return connectColorWell({
      value: this.currentValue(),
      label: this.label ?? messages.chooseColor,
      customLabel: messages.customColor,
      disabled: this.disabled,
      swatches: this.swatches,
      direction,
      onSelect: (hex) => this.commit(hex),
    });
  });

  ngOnChanges(): void {
    if (!this.initializedDefault) {
      this.initializedDefault = true;
      this.innerValue.set(normalizeHexColor(this.defaultValue));
    }
    this.inputs.update((v) => v + 1);
  }

  private commit(next: string): void {
    const current = this.currentValue();
    const hex = normalizeHexColor(next, current);
    if (this.value === undefined) this.innerValue.set(hex);
    if (hex !== current) this.valueChange.emit(hex);
  }
}
