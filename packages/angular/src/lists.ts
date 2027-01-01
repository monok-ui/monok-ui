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
import { MONOK_I18N } from './i18n.js';
import { MkPartDirective, MkSlotDirective, MkTriggerDirective } from './internal/directives.js';
import { MachineComponent } from '@monok-ui/adapters/angular';
import { MkPopoverComponent } from './popups.js';

/* ReorderList */

export interface MkReorderListItem {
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
 * @slot {{ item: MkReorderListItem; index: number }} item - Content of a row, in place of its icon and texts.
 */
@Component({
  selector: 'mk-reorder-list',
  standalone: true,
  imports: [MkPartDirective, NgTemplateOutlet],
  host: { '[attr.aria-label]': 'null' },
  template: `
    <div [mkPart]="parts().root">
      <p [mkPart]="parts().instructions">{{ instructionsText() }}</p>
      <ul #listEl [mkPart]="parts().list">
        @for (row of snapshot().items; track row.id; let i = $index) {
          @if (itemFor(row.id); as item) {
            <li [mkPart]="parts().getItem(row)">
              <div [mkPart]="parts().getContent()">
                @if (itemSlot(); as slot) {
                  <ng-container
                    [ngTemplateOutlet]="slot.template"
                    [ngTemplateOutletContext]="{ item: item, index: i, close: noop }"
                  />
                } @else {
                  @if (item.icon) {
                    <span [mkPart]="parts().getIcon()">{{ item.icon }}</span>
                  }
                  <span [mkPart]="parts().getText()">
                    <span [mkPart]="parts().getLabel()">{{ item.label }}</span>
                    @if (item.description) {
                      <span [mkPart]="parts().getDescription()">{{ item.description }}</span>
                    }
                  </span>
                }
              </div>
              <button [mkPart]="parts().getMove(row, -1)">
                <svg width="14" height="8" viewBox="0 0 14 8" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                  <path d="M1 7l6-6 6 6" />
                </svg>
              </button>
              <button [mkPart]="parts().getMove(row, 1)">
                <svg width="14" height="8" viewBox="0 0 14 8" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
                  <path d="M1 1l6 6 6-6" />
                </svg>
              </button>
              <button [mkPart]="parts().getGrip(row)">
                <svg
                  width="21"
                  height="14"
                  viewBox="0 0 21 14"
                  fill="currentColor"
                  aria-hidden="true"
                  focusable="false"
                >
                  <rect x="0" y="1" width="21" height="1.5" rx="0.75" />
                  <rect x="0" y="6.25" width="21" height="1.5" rx="0.75" />
                  <rect x="0" y="11.5" width="21" height="1.5" rx="0.75" />
                </svg>
              </button>
            </li>
          }
        }
      </ul>
      <div [mkPart]="parts().announcer">{{ snapshot().announcement }}</div>
    </div>
  `,
})
export class MkReorderListComponent
  extends MachineComponent<ReorderSnapshot, ReorderEvent, ReorderProps>
  implements AfterViewInit, OnDestroy
{
  /** Ordered items displayed as draggable rows. */
  @Input({ required: true }) items: readonly MkReorderListItem[] = [];
  /** Disables dragging and keyboard reordering. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Accessible name for the list. */
  @Input('aria-label') ariaLabel?: string;
  /** Fires with all ids in their new order after a drag, a keyboard drop, or a press on an arrow button. */
  @Output() readonly reorder = new EventEmitter<string[]>();

  @ViewChild('listEl') private listRef?: ElementRef<HTMLElement>;
  @ContentChildren(MkSlotDirective) private slots?: QueryList<MkSlotDirective>;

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

  protected itemFor(id: string): MkReorderListItem | undefined {
    return this.items.find((item) => item.id === id);
  }

  protected itemSlot(): MkSlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkSlot === 'item');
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
  selector: 'mk-color-well',
  standalone: true,
  imports: [MkPartDirective, MkPopoverComponent, MkSlotDirective, MkTriggerDirective],
  template: `
    @if (disabled) {
      <button [mkPart]="parts().trigger">
        <span [mkPart]="parts().ring">
          <span [mkPart]="parts().swatchPreview" [style.background-color]="currentValue()"></span>
        </span>
      </button>
    } @else {
      <mk-popover [aria-label]="resolvedLabel()">
        <button mkTrigger [mkPart]="parts().trigger">
          <span [mkPart]="parts().ring">
            <span [mkPart]="parts().swatchPreview" [style.background-color]="currentValue()"></span>
          </span>
        </button>
        <ng-template mkSlot="content">
          <div [mkPart]="parts().panel">
            <div [mkPart]="parts().grid">
              @for (hex of parts().normalizedSwatches; track hex + '-' + $index; let i = $index) {
                <button [mkPart]="parts().getSwatch(hex, i)" [style.background-color]="hex"></button>
              }
            </div>
            <div [mkPart]="parts().customRow">
              <label [mkPart]="parts().customLabel">
                <span>{{ customLabelText() }}</span>
                <input [mkPart]="parts().customInput" />
              </label>
            </div>
          </div>
        </ng-template>
      </mk-popover>
    }
  `,
})
export class MkColorWellComponent implements OnChanges {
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
