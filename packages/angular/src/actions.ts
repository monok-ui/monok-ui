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
  connectActionSheet,
  connectChip,
  createPartBinding,
  createSwipeActionsControl,
  type ActionSheetItemRef,
  type SwipeActionRef,
  type SwipeActionsOpen,
  type SwipeActionsSide,
} from '@monok-ui/dom';
import { injectMessages, MONOK_I18N } from './i18n.js';
import {
  MkAfterRenderDirective,
  MkIconComponent,
  MkPartDirective,
  MkPopupDirective,
  MkPortalDirective,
  MkSlotDirective,
} from './internal/directives.js';
import { DIALOG_END, DIALOG_START, MkDialogComponent } from './popups.js';

export type { ActionSheetItemRef, SwipeActionRef, SwipeActionsOpen, SwipeActionsSide };

/* Chip */

/**
 * @slot icon - Icon before the label.
 */
@Component({
  selector: 'mk-chip',
  standalone: true,
  imports: [MkAfterRenderDirective, MkIconComponent, MkPartDirective, NgTemplateOutlet],
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    <ng-template #chipContent><ng-content /></ng-template>
    @if (interactive()) {
      <button [mkPart]="parts().trigger">
        @if (slot('icon'); as iconTpl) {
          <span [mkPart]="parts().icon"><ng-container [ngTemplateOutlet]="iconTpl" /></span>
        }
        <span #labelEl [mkPart]="parts().label"><ng-container [ngTemplateOutlet]="chipContent" /></span>
      </button>
    } @else {
      <span [mkPart]="parts().trigger">
        @if (slot('icon'); as iconTpl) {
          <span [mkPart]="parts().icon"><ng-container [ngTemplateOutlet]="iconTpl" /></span>
        }
        <span #labelEl [mkPart]="parts().label"><ng-container [ngTemplateOutlet]="chipContent" /></span>
      </span>
    }
    @if (removable()) {
      <button [mkPart]="parts().remove"><mk-icon name="close" /></button>
    }
  `,
})
export class MkChipComponent implements AfterViewInit, OnChanges, OnDestroy {
  /** Optional text used for the remove button label when projected content is non-text. */
  @Input() label?: string;
  /** Whether the chip is currently selected. */
  @Input({ transform: booleanAttribute }) selected = false;
  /** Disables toggling and removing the chip. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Enables toggle button mode (`aria-pressed`) and emits the next selected state. */
  @Output() readonly selectedChange = new EventEmitter<boolean>();
  /** Adds a remove button and handles Backspace and Delete while focused. */
  @Output() readonly remove = new EventEmitter<void>();

  @ViewChild('labelEl') private labelEl?: ElementRef<HTMLElement>;
  @ContentChildren(MkSlotDirective) private slots?: QueryList<MkSlotDirective>;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly binding = createPartBinding(this.host);
  private readonly i18n = inject(MONOK_I18N);
  private readonly inputs = signal(0);
  private readonly projectedLabel = signal('');

  protected readonly interactive = computed(() => {
    this.inputs();
    return this.selectedChange.observed;
  });
  protected readonly removable = computed(() => {
    this.inputs();
    return this.remove.observed;
  });

  protected readonly parts = computed(() => {
    this.inputs();
    const { t } = this.i18n();
    const labelText = this.label ?? this.projectedLabel();
    const removable = this.remove.observed;
    return connectChip({
      selected: this.selected,
      disabled: this.disabled,
      hasIcon: Boolean(this.slot('icon')),
      interactive: this.selectedChange.observed,
      removable,
      removeLabel: removable ? t('removeItem', { label: labelText }).trim() : undefined,
      onToggle: this.selectedChange.observed
        ? () => this.selectedChange.emit(!this.selected)
        : undefined,
      onRemove: removable ? () => this.remove.emit() : undefined,
    });
  });

  protected readonly afterRender = () => {
    this.binding.update(this.parts().root);
  };

  protected slot(name: string) {
    return this.slots?.find((item) => item.mkSlot === name)?.template ?? null;
  }

  ngAfterViewInit(): void {
    const text = this.labelEl?.nativeElement.textContent?.trim() ?? '';
    if (text && text !== this.projectedLabel()) {
      this.projectedLabel.set(text);
    }
  }

  ngOnChanges(): void {
    this.inputs.update((version) => version + 1);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

/* SwipeActions */

@Component({
  selector: 'mk-swipe-actions',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective],
  host: { style: 'display: block' },
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    <div #contentEl [mkPart]="parts().content">
      <ng-content />
    </div>
    @if (leading.length > 0) {
      <div #leadingEl [mkPart]="parts().leadingActions">
        @for (action of leading; track action.id; let i = $index) {
          <button [mkPart]="parts().getAction(action, 'leading', i)">
            <span data-scope="swipe-actions" data-part="label">{{ action.label }}</span>
          </button>
        }
      </div>
    }
    @if (trailing.length > 0) {
      <div #trailingEl [mkPart]="parts().trailingActions">
        @for (action of trailing; track action.id; let i = $index) {
          <button [mkPart]="parts().getAction(action, 'trailing', i)">
            <span data-scope="swipe-actions" data-part="label">{{ action.label }}</span>
          </button>
        }
      </div>
    }
  `,
})
export class MkSwipeActionsComponent implements OnChanges, OnDestroy {
  /** Actions revealed when swiping toward the inline end. */
  @Input() leading: SwipeActionRef[] = [];
  /** Actions revealed when swiping toward the inline start. */
  @Input() trailing: SwipeActionRef[] = [];
  /** Runs the outermost action when swiped past 65% of the row width. */
  @Input({ transform: booleanAttribute }) fullSwipe = true;
  /** Controlled open side (`'leading'`, `'trailing'`, or `null`). */
  @Input() open?: SwipeActionsOpen;
  /** Initial open side when uncontrolled. */
  @Input() defaultOpen: SwipeActionsOpen = null;
  /** Emitted when the open side changes. */
  @Output() readonly openChange = new EventEmitter<SwipeActionsOpen>();

  @ViewChild('contentEl') private contentEl?: ElementRef<HTMLElement>;
  @ViewChild('leadingEl') private leadingEl?: ElementRef<HTMLElement>;
  @ViewChild('trailingEl') private trailingEl?: ElementRef<HTMLElement>;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly binding = createPartBinding(this.host);
  private readonly ownOpen = signal<SwipeActionsOpen>(null);
  private readonly inputs = signal(0);
  private initializedDefault = false;

  private readonly control = createSwipeActionsControl({
    onOpenChange: (next) => {
      if (this.open === undefined) this.ownOpen.set(next);
      this.openChange.emit(next);
    },
  });

  protected readonly currentOpen = computed<SwipeActionsOpen>(() => {
    this.inputs();
    return this.open !== undefined ? this.open : this.ownOpen();
  });

  protected readonly parts = computed(() => {
    this.inputs();
    return this.control.connect({
      leading: this.leading,
      trailing: this.trailing,
      open: this.currentOpen(),
      fullSwipe: this.fullSwipe,
    });
  });

  protected readonly afterRender = () => {
    this.binding.update(this.parts().root);
    this.control.setElements({
      root: this.host,
      content: this.contentEl?.nativeElement ?? null,
      leading: this.leadingEl?.nativeElement ?? null,
      trailing: this.trailingEl?.nativeElement ?? null,
    });
    this.control.sync({
      leading: this.leading,
      trailing: this.trailing,
      open: this.currentOpen(),
      fullSwipe: this.fullSwipe,
    });
  };

  ngOnChanges(): void {
    if (!this.initializedDefault) {
      this.initializedDefault = true;
      this.ownOpen.set(this.defaultOpen);
    }
    this.inputs.update((version) => version + 1);
  }

  ngOnDestroy(): void {
    this.control.destroy();
    this.binding.destroy();
  }
}

/* ActionSheet */

/**
 * @slot footer - Not used. The actions and the cancel button take its place.
 */
@Component({
  selector: 'mk-action-sheet',
  standalone: true,
  imports: [MkAfterRenderDirective, MkIconComponent, MkPartDirective, MkPopupDirective, MkPortalDirective, NgTemplateOutlet],
  host: { style: 'display: contents', '[attr.aria-label]': 'null', '[attr.title]': 'null' },
  template: `
    ${DIALOG_START}
          <div [mkPart]="actionParts().list">
            @for (item of items; track item.id) {
              <button [mkPart]="actionParts().getItem(item)">{{ item.label }}</button>
            }
            <button [mkPart]="actionParts().cancel">{{ cancelLabel ?? messages().cancel }}</button>
          </div>
    ${DIALOG_END}
  `,
})
export class MkActionSheetComponent extends MkDialogComponent {
  /** Actions rendered as pill rows in the panel. */
  @Input({ required: true }) items: ActionSheetItemRef[] = [];
  /** Label for the final cancel button. Defaults to the built-in cancel text. */
  @Input() cancelLabel?: string;
  /** Emitted with the selected item's id when an action is chosen. */
  @Output() readonly itemSelect = new EventEmitter<string>();

  override presentation = 'sheet' as const;
  override presenceMode = 'animated' as const;
  override closeButton = false;
  override closeOnBackdrop = true;
  override closeOnEscape = true;
  protected override readonly isActionSheet = true;

  protected readonly actionParts = computed(() => {
    this.inputs();
    return connectActionSheet({
      items: this.items,
      onSelect: (id) => this.itemSelect.emit(id),
      onClose: () => this.close(),
    });
  });
}
