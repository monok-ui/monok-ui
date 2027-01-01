import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  ContentChild,
  ContentChildren,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  QueryList,
  signal,
  TemplateRef,
  ViewChild,
  type AfterViewInit,
  type OnChanges,
  type OnDestroy,
} from '@angular/core';
import type { FloatingSide } from '@monok-ui/core';
import {
  bindEditMenuArea,
  bindEditMenuPosition,
  bindFabOutsidePress,
  bindListIndex,
  bindTip,
  buildListIndexEntries,
  computeEditMenuFitCount,
  connectEditMenu,
  connectFab,
  connectListIndex,
  connectTip,
  EDIT_MENU_MAX_WIDTH,
  FLOATING_STYLE,
  type EditMenuItemRef,
  type FabItemRef,
  type FabPosition,
  type ListIndexItem as CoreListIndexItem,
  type TipActionRef,
} from '@monok-ui/dom';
import { injectMessages } from './theme.js';
import {
  AfterRenderDirective,
  Icon,
  PartDirective,
  PortalDirective,
  SlotDirective,
  TriggerDirective,
} from './directives.js';
import { DropdownMenu, type MenuItem } from './popups.js';

let nextExtrasId = 0;

function slotIn(slots: QueryList<SlotDirective> | undefined, name: string): TemplateRef<any> | null {
  return slots?.find((item) => item.mkGlassSlot === name)?.template ?? null;
}

/* Fab */

export interface FabItem extends FabItemRef {
  /** Uses `<ng-template mkGlassSlot="item-icon" let-item="item">` for this item's icon. */
  icon?: boolean;
}

/**
 * @slot icon - Icon of the main button. Defaults to a plus sign.
 * @slot {{ item: FabItem }} item-icon - Icon of a small button whose item sets `icon`.
 */
@Component({
  selector: 'mk-glass-fab',
  standalone: true,
  imports: [Icon, PartDirective, NgTemplateOutlet],
  host: { style: 'display: contents' },
  template: `
    <div #root [mkGlassPart]="parts().root">
      <button #trigger [mkGlassPart]="parts().trigger">
        <span [mkGlassPart]="parts().icon">
          @if (slot('icon'); as iconSlot) {
            <ng-container [ngTemplateOutlet]="iconSlot" />
          } @else {
            <mk-glass-icon name="plus" />
          }
        </span>
        @if (extended) {
          <span [mkGlassPart]="parts().label">{{ label }}</span>
        }
      </button>
      @if (isOpen() && items) {
        <div [mkGlassPart]="parts().menu">
          @for (item of items; track item.id; let i = $index) {
            <button [mkGlassPart]="itemPart(item, i)" [style.--mk-fab-index]="i">
              <span [mkGlassPart]="parts().itemLabel">{{ item.label }}</span>
              <span [mkGlassPart]="parts().itemIcon">
                @if (item.icon && slot('item-icon'); as itemIconSlot) {
                  <ng-container [ngTemplateOutlet]="itemIconSlot" [ngTemplateOutletContext]="{ item }" />
                }
              </span>
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class Fab implements OnChanges, OnDestroy {
  /** Accessible name of the button; also shown beside the icon when `extended`. */
  @Input({ required: true }) label = '';
  /** Shows the label beside the icon in a pill button. */
  @Input({ transform: booleanAttribute }) extended = false;
  /** Smaller buttons opened above the FAB on press. Turns it into a menu button. */
  @Input() items?: readonly FabItem[];
  /** Pins the button to the bottom of the viewport, or leaves it in flow when `null`. */
  @Input() position: FabPosition = null;
  /** Controlled open state. Use with `[(open)]`. */
  @Input() open?: boolean;
  /** Initial open state when uncontrolled. */
  @Input({ transform: booleanAttribute }) defaultOpen = false;
  /** Emits when pressed and there are no `items`. */
  @Output() readonly press = new EventEmitter<void>();
  /** Fires when the menu of `items` opens or closes. */
  @Output() readonly openChange = new EventEmitter<boolean>();

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  @ViewChild('root') private root?: ElementRef<HTMLElement>;
  @ViewChild('trigger') private trigger?: ElementRef<HTMLButtonElement>;

  private readonly uid = `mk-fab-${++nextExtrasId}`;
  private readonly ownOpen = signal<boolean | undefined>(undefined);
  private readonly version = signal(0);
  private stopOutside = () => {};
  private pendingFocus: 'first' | 'last' | null = null;

  protected readonly hasItems = () => Boolean(this.items && this.items.length > 0);
  protected readonly isOpen = computed(() => {
    this.version();
    return this.hasItems() && (this.open ?? this.ownOpen() ?? this.defaultOpen);
  });

  protected readonly parts = computed(() => {
    this.version();
    return connectFab(
      {
        id: this.uid,
        label: this.label,
        extended: this.extended,
        open: this.isOpen(),
        hasItems: this.hasItems(),
        position: this.position,
      },
      {
        onToggle: (focus?: 'first' | 'last') => {
          if (!this.isOpen() && focus) this.pendingFocus = focus;
          this.setOpen(!this.isOpen());
        },
        onClose: () => this.setOpen(false),
        onPress: () => this.press.emit(),
        focusTrigger: () => this.trigger?.nativeElement.focus(),
      }
    );
  });

  protected slot(name: string) {
    return slotIn(this.slots, name);
  }

  protected itemPart(item: FabItem, index: number) {
    return this.parts().getItem(item, index, () => item.onSelect?.());
  }

  private setOpen(next: boolean): void {
    if (this.open === undefined) this.ownOpen.set(next);
    this.openChange.emit(next);
    this.syncOutside();
  }

  private destroyed = false;
  private syncOutside(): void {
    this.stopOutside();
    this.stopOutside = () => {};
    queueMicrotask(() => {
      if (this.destroyed) return;
      this.stopOutside();
      if (this.isOpen() && this.root && typeof window !== 'undefined') {
        this.stopOutside = bindFabOutsidePress(this.root.nativeElement, () => this.setOpen(false));
        if (this.pendingFocus) {
          const focus = this.pendingFocus;
          this.pendingFocus = null;
          const menuItems = [...this.root.nativeElement.querySelectorAll<HTMLElement>('[data-scope="fab"][data-part="item"]:not(:disabled)')];
          (focus === 'first' ? menuItems[0] : menuItems[menuItems.length - 1])?.focus();
        }
      }
    });
  }

  ngOnChanges(): void {
    this.version.update((v) => v + 1);
    this.syncOutside();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopOutside();
  }
}

/* Tip */

export type TipAction = TipActionRef;

/**
 * @slot mkGlassTrigger - Element the tip points at, and a press on it opens or closes the tip.
 * @slot icon - Icon before the title and text.
 */
@Component({
  selector: 'mk-glass-tip-frame',
  standalone: true,
  host: { style: 'display: contents' },
  // monok-graphic: rounded balloon outline with arrow for Tip
  template: '<svg><path /></svg>',
})
class TipFrame {}

/**
 * @slot mkGlassTrigger - Element the tip points at, and a press on it opens or closes the tip.
 * @slot icon - Icon before the title and text.
 */
@Component({
  selector: 'mk-glass-tip',
  standalone: true,
  imports: [Icon, PartDirective, PortalDirective, NgTemplateOutlet, TipFrame],
  host: { style: 'display: contents', '[attr.title]': 'null' },
  template: `
    @if (!inline && !target) {
      <ng-content select="[mkGlassTrigger]" />
    }
    @if (inline && isOpen()) {
      <ng-container [ngTemplateOutlet]="panelTpl" />
    }
    @if (!inline && isOpen()) {
      <div #panel mkGlassPortal [mkGlassPart]="parts().panel" [style]="floatingStyle">
        <mk-glass-tip-frame [mkGlassPart]="parts().frame" />
        <ng-container [ngTemplateOutlet]="bodyTpl" />
      </div>
    }
    <ng-template #panelTpl>
      <div [mkGlassPart]="parts().panel">
        <ng-container [ngTemplateOutlet]="bodyTpl" />
      </div>
    </ng-template>
    <ng-template #bodyTpl>
      <div [mkGlassPart]="parts().body">
        @if (slot('icon'); as iconSlot) {
          <span [mkGlassPart]="parts().icon"><ng-container [ngTemplateOutlet]="iconSlot" /></span>
        }
        <div [mkGlassPart]="parts().text">
          @if (title) {
            <div [mkGlassPart]="parts().title">{{ title }}</div>
          }
          @if (description) {
            <div [mkGlassPart]="parts().description">{{ description }}</div>
          }
        </div>
      </div>
      <button [mkGlassPart]="parts().close">
        <span data-scope="tip" data-part="close-circle" class="mk-glass-tip-close-circle" aria-hidden="true"><mk-glass-icon name="close" /></span>
      </button>
      @if (actions && actions.length > 0) {
        <div [mkGlassPart]="parts().actions">
          @for (action of actions; track action.id) {
            <button [mkGlassPart]="actionPart(action)">{{ action.label }}</button>
          }
        </div>
      }
    </ng-template>
  `,
})
export class Tip implements AfterViewInit, OnChanges, OnDestroy {
  /** Element the tip points at when not using `[mkGlassTrigger]`. */
  @Input() target?: HTMLElement | null;
  /** Short heading of the hint. */
  @Input() title?: string;
  /** Supporting explanation text. */
  @Input() description?: string;
  /** Action buttons shown below the text. */
  @Input() actions?: readonly TipAction[];
  /** Controlled open state. Use with `[(open)]`. */
  @Input() open?: boolean;
  /** Initial open state when uncontrolled. Defaults to `true`. */
  @Input({ transform: booleanAttribute }) defaultOpen = true;
  /** Preferred side relative to the target. Flips when space runs out. */
  @Input() side: FloatingSide = 'bottom';
  /** Renders as a plain card inside the page instead of floating with an arrow. */
  @Input({ transform: booleanAttribute }) inline = false;
  /** Fires when the tip opens or closes. */
  @Output() readonly openChange = new EventEmitter<boolean>();

  @ContentChild(TriggerDirective) private trigger?: TriggerDirective;
  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  @ViewChild('panel') private panel?: ElementRef<HTMLElement>;

  private readonly messages = injectMessages();
  private readonly uid = `mk-tip-${++nextExtrasId}`;
  private readonly ownOpen = signal<boolean | undefined>(undefined);
  private readonly version = signal(0);
  protected readonly floatingStyle = FLOATING_STYLE;
  private stopBind = () => {};
  private mounted = false;

  protected readonly isOpen = computed(() => {
    this.version();
    return this.open ?? this.ownOpen() ?? this.defaultOpen;
  });

  protected readonly parts = computed(() => {
    this.version();
    return connectTip(
      {
        id: this.uid,
        title: this.title,
        closeLabel: this.messages().close,
        inline: this.inline,
        actionCount: this.actions?.length ?? 0,
      },
      () => this.setOpen(false)
    );
  });

  protected slot(name: string) {
    return slotIn(this.slots, name);
  }

  protected actionPart(action: TipAction) {
    return this.parts().getAction(action, () => action.onSelect?.());
  }

  private setOpen(next: boolean): void {
    if (this.open === undefined) this.ownOpen.set(next);
    this.openChange.emit(next);
    this.syncBind();
  }

  private destroyed = false;
  private syncBind(): void {
    this.stopBind();
    this.stopBind = () => {};
    if (!this.mounted || this.inline || typeof window === 'undefined') return;
    queueMicrotask(() => {
      if (this.destroyed) return;
      this.stopBind();
      const anchor = this.target ?? this.trigger?.element;
      const panelEl = this.panel?.nativeElement;
      if (this.isOpen() && anchor && panelEl) {
        this.stopBind = bindTip({ anchor, panel: panelEl, side: this.side, onEscape: () => this.setOpen(false) });
      }
    });
  }

  ngAfterViewInit(): void {
    this.mounted = true;
    this.trigger?.apply({ attrs: { 'data-scope': 'tip', 'data-part': 'trigger' }, events: { click: () => this.setOpen(!this.isOpen()) } }, 'tip');
    this.syncBind();
  }

  ngOnChanges(): void {
    this.version.update((v) => v + 1);
    this.syncBind();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.stopBind();
  }
}

/* EditMenu */

export interface EditMenuItem extends EditMenuItemRef {
  /** Uses `<ng-template mkGlassSlot="icon" let-item="item">` for this item's icon. */
  icon?: boolean;
}

/**
 * @slot {{ item: EditMenuItem }} icon - Icon before the label of an action whose item sets `icon`.
 */
@Component({
  selector: 'mk-glass-edit-menu',
  standalone: true,
  imports: [AfterRenderDirective, DropdownMenu, Icon, PartDirective, PortalDirective, TriggerDirective, NgTemplateOutlet],
  host: { style: 'display: contents' },
  template: `
    <ng-container [mkGlassAfterRender]="afterRender" />
    <div #root [mkGlassPart]="parts().root">
      <ng-content />
      @if (isOpen()) {
        <div #bar mkGlassPortal [mkGlassPart]="parts().bar">
          @for (item of visibleItems(); track item.id; let i = $index) {
            @if (i > 0) {
              <span [mkGlassPart]="parts().divider"></span>
            }
            <button [mkGlassPart]="itemPart(item)">
              @if (item.icon && slot('icon'); as iconSlot) {
                <span [mkGlassPart]="parts().icon"><ng-container [ngTemplateOutlet]="iconSlot" [ngTemplateOutletContext]="{ item }" /></span>
              }
              <span>{{ item.label }}</span>
            </button>
          }
          @if (overflowItems().length > 0) {
            <span [mkGlassPart]="parts().divider"></span>
            <mk-glass-dropdown-menu
              [items]="overflowItems()"
              [open]="menuOpen()"
              (openChange)="menuOpen.set($event)"
              side="bottom"
              align="end"
            >
              <button mkGlassTrigger [mkGlassPart]="parts().more">
                <mk-glass-icon name="right" />
              </button>
            </mk-glass-dropdown-menu>
          }
        </div>
      }
    </div>
  `,
})
export class EditMenu implements AfterViewInit, OnChanges, OnDestroy {
  /** Actions shown over the selected text. Overflow moves behind a chevron menu. */
  @Input({ required: true }) items: readonly EditMenuItem[] = [];
  /** Controlled open state. Use with `[(open)]`. */
  @Input() open?: boolean;
  /** Fires with `true` for each new selection, and with `false` when the bar closes. */
  @Output() readonly openChange = new EventEmitter<boolean>();

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  @ViewChild('root', { static: true }) private root!: ElementRef<HTMLElement>;
  @ViewChild('bar') private bar?: ElementRef<HTMLElement>;

  private readonly messages = injectMessages();
  private readonly ownOpen = signal(false);
  protected readonly menuOpen = signal(false);
  private readonly version = signal(0);
  private readonly fitCount = signal(0);
  private readonly measuring = signal(true);
  private selRect: DOMRect | null = null;
  private returnFocus: HTMLElement | null = null;
  private pendingFocus = false;
  private stopArea = () => {};
  private stopPos = () => {};
  private lastBarKey = '';
  private posBar: HTMLElement | null = null;
  private posRect: DOMRect | null = null;

  protected readonly isOpen = computed(() => {
    this.version();
    return this.open ?? this.ownOpen();
  });

  protected readonly parts = computed(() => {
    const text = this.messages();
    return connectEditMenu(
      { label: text.editActions, moreLabel: text.moreActions },
      () => this.closeAndReturn()
    );
  });

  protected readonly visibleItems = computed(() => {
    this.version();
    return this.measuring() ? this.items : this.items.slice(0, this.fitCount());
  });

  protected readonly overflowItems = computed<MenuItem[]>(() => {
    this.version();
    if (this.measuring()) return [];
    return this.items.slice(this.fitCount()).map((item) => ({
      id: item.id,
      label: item.label,
      destructive: item.destructive,
      onSelect: () => {
        item.onSelect?.();
        this.setOpen(false);
      },
    }));
  });

  protected slot(name: string) {
    return slotIn(this.slots, name);
  }

  protected itemPart(item: EditMenuItem) {
    return this.parts().getItem(item, () => {
      item.onSelect?.();
      this.setOpen(false);
    });
  }

  private setOpen(next: boolean): void {
    if (this.open === undefined) this.ownOpen.set(next);
    this.openChange.emit(next);
    if (!next) {
      this.menuOpen.set(false);
      this.stopPos();
      this.stopPos = () => {};
      this.posBar = null;
      this.posRect = null;
      this.lastBarKey = '';
    }
  }

  private closeAndReturn(): void {
    this.setOpen(false);
    if (this.returnFocus && this.returnFocus.isConnected) this.returnFocus.focus();
    this.returnFocus = null;
  }

  protected readonly afterRender = (): void => {
    if (!this.isOpen() || typeof window === 'undefined') {
      if (this.posBar) {
        this.stopPos();
        this.stopPos = () => {};
        this.posBar = null;
        this.posRect = null;
        this.lastBarKey = '';
      }
      return;
    }
    const barEl = this.bar?.nativeElement;
    if (!barEl) return;
    const itemsKey = this.items.map((item) => `${item.id}:${item.label}`).join('|');
    if (this.lastBarKey !== itemsKey) {
      this.lastBarKey = itemsKey;
      queueMicrotask(() => {
        if (!this.isOpen() || !this.bar) return;
        this.measuring.set(true);
        this.fitCount.set(this.items.length);
        queueMicrotask(() => {
          const el = this.bar?.nativeElement;
          if (!el || !this.isOpen()) return;
          const buttons = [...el.querySelectorAll<HTMLElement>('[data-scope="edit-menu"][data-part="item"]')];
          const widths = buttons.map((button) => button.getBoundingClientRect().width);
          const vw = el.ownerDocument.documentElement.clientWidth || window.innerWidth;
          const maxWidth = Math.min(EDIT_MENU_MAX_WIDTH, Math.max(120, vw - 16));
          this.fitCount.set(computeEditMenuFitCount(widths, maxWidth));
          this.measuring.set(false);
        });
      });
      return;
    }
    if (!this.measuring() && (this.posBar !== barEl || this.posRect !== this.selRect)) {
      this.stopPos();
      this.posBar = barEl;
      this.posRect = this.selRect;
      this.stopPos = bindEditMenuPosition(barEl, this.root.nativeElement, this.selRect);
    }
    if (!this.measuring() && this.pendingFocus) {
      barEl.querySelector<HTMLElement>('button:not(:disabled)')?.focus();
      this.pendingFocus = false;
    }
  };

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    this.stopArea = bindEditMenuArea({
      root: this.root.nativeElement,
      isOpen: () => this.isOpen(),
      isMenuOpen: () => this.menuOpen(),
      onSelectionChange: (rect) => {
        this.selRect = rect;
        if (rect) this.setOpen(true);
        else if (this.isOpen()) this.setOpen(false);
      },
      onAltF10: (rect, returnTo) => {
        this.returnFocus = returnTo;
        this.pendingFocus = true;
        this.selRect = rect;
        if (this.isOpen() && this.bar) {
          this.bar.nativeElement.querySelector<HTMLElement>('button:not(:disabled)')?.focus();
          this.pendingFocus = false;
        } else {
          this.setOpen(true);
        }
      },
    });
  }

  ngOnChanges(): void {
    this.version.update((v) => v + 1);
  }

  ngOnDestroy(): void {
    this.stopArea();
    this.stopPos();
  }
}

/* ListIndex */

export type ListIndexItem = CoreListIndexItem;

@Component({
  selector: 'mk-glass-list-index',
  standalone: true,
  imports: [PartDirective],
  host: { '[attr.aria-label]': 'null', style: 'display: contents' },
  template: `
    <div #root [mkGlassPart]="parts().root">
      @for (entry of entries(); track entry.kind === 'dot' ? entry.key : entry.item.id) {
        @if (entry.kind === 'dot') {
          <span [mkGlassPart]="parts().dot"></span>
        } @else {
          <span [mkGlassPart]="parts().letter" [attr.data-active]="entry.index === parts().activeIndex ? '' : null">
            {{ entry.item.label }}
          </span>
        }
      }
      <span [mkGlassPart]="parts().bubble">{{ activeLabel() }}</span>
    </div>
  `,
})
export class ListIndex implements AfterViewInit, OnChanges, OnDestroy {
  /** Ordered section entries to scrub through. */
  @Input({ required: true }) items: readonly ListIndexItem[] = [];
  /** Currently active entry id. */
  @Input() activeId?: string;
  /** Name of the index for screen readers. Defaults to a built-in name. */
  @Input('aria-label') ariaLabel?: string;
  /** Emits immediately with the id of the entry under the pointer or keyboard. */
  @Output() readonly select = new EventEmitter<string>();

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  @ViewChild('root', { static: true }) private root!: ElementRef<HTMLElement>;
  private readonly messages = injectMessages();
  private readonly ownId = signal<string | undefined>(undefined);
  private readonly height = signal(0);
  private readonly version = signal(0);
  private stop = () => {};

  protected readonly parts = computed(() => {
    this.version();
    return connectListIndex({
      items: this.items,
      activeId: this.activeId ?? this.ownId() ?? this.items[0]?.id,
      label: this.ariaLabel ?? this.messages().indexLabel,
    });
  });

  protected readonly entries = computed(() => {
    this.version();
    return buildListIndexEntries(this.items, this.height());
  });

  protected readonly activeLabel = computed(() => this.items[this.parts().activeIndex]?.label ?? '');

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    this.stop = bindListIndex({
      element: this.root.nativeElement,
      getItems: () => this.items,
      getActiveIndex: () => this.parts().activeIndex,
      onSelect: (id) => {
        if (this.activeId === undefined) this.ownId.set(id);
        this.select.emit(id);
      },
      onHeightChange: (next) => this.height.set(next),
    });
  }

  ngOnChanges(): void {
    this.version.update((v) => v + 1);
  }

  ngOnDestroy(): void {
    this.stop();
  }
}
