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
  TemplateRef,
  type AfterViewInit,
  type OnChanges,
  type OnDestroy,
  type OnInit,
} from '@angular/core';
import { connectList, connectListItem, connectScrollEdge, connectSidebar, SCROLL_EDGE_LAYERS, SIDEBAR_OVERLAY_QUERY, type PopupOptions } from '@monok-ui/dom';
import { createPartBinding } from './directives.js';
import { injectTheme } from './theme.js';
import { AfterRenderDirective, Icon, PartDirective, PopupDirective, SlotDirective } from './directives.js';

let sequence = 0;
const slotIn = (slots: QueryList<SlotDirective> | undefined, name: string): TemplateRef<any> | null =>
  slots?.find((item) => item.mkSolidSlot === name)?.template ?? null;

/* List */

@Component({
  selector: 'mk-solid-list',
  standalone: true,
  imports: [PartDirective],
  host: { '[attr.aria-label]': 'null', style: 'display: block' },
  template: `
    <div [mkSolidPart]="parts().root">
      @if (header) {
        <div [mkSolidPart]="parts().header">{{ header }}</div>
      }
      <ul [mkSolidPart]="parts().rows"><ng-content /></ul>
      @if (footer) {
        <div [mkSolidPart]="parts().footer">{{ footer }}</div>
      }
    </div>
  `,
})
export class List {
  /** Small text above the rows. Also names the list. */
  @Input() header?: string;
  /** Small text below the rows. */
  @Input() footer?: string;
  /** Puts the rows on a card with round corners. Otherwise they reach both edges. */
  @Input({ transform: booleanAttribute }) inset = true;
  /** Name of the list for screen readers, in place of `header`. */
  @Input('aria-label') ariaLabel?: string;

  private readonly id = `mk-list-${(sequence += 1)}`;
  protected readonly parts = () =>
    connectList({ id: this.id, hasHeader: Boolean(this.header), label: this.ariaLabel, inset: this.inset });
}

/**
 * Goes on an `<li>`, so that the list stays a real one: `<li mk-list-item title="Wi-Fi"></li>`.
 *
 * @slot action - A control at the end, such as a switch.
 * @slot icon - Icon or picture at the start.
 */
@Component({
  selector: 'li[mkSolidListItem]',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective, NgTemplateOutlet],
  host: { '[attr.title]': 'null', '[attr.value]': 'null' },
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    @switch (parts().tag) {
      @case ('a') { <a [mkSolidPart]="parts().row"><ng-container [ngTemplateOutlet]="content" /></a> }
      @case ('button') { <button [mkSolidPart]="parts().row"><ng-container [ngTemplateOutlet]="content" /></button> }
      @default { <div [mkSolidPart]="parts().row"><ng-container [ngTemplateOutlet]="content" /></div> }
    }
    @if (slot('action'); as action) {
      <span data-scope="list" data-part="action" class="mk-solid-list-action"><ng-container [ngTemplateOutlet]="action" /></span>
    }
    <ng-content />
    <ng-template #content>
      @if (slot('icon'); as icon) {
        <span [mkSolidPart]="parts().icon"><ng-container [ngTemplateOutlet]="icon" /></span>
      }
      <span [mkSolidPart]="parts().text">
        <span [mkSolidPart]="parts().title">{{ title }}</span>
        @if (description) {
          <span [mkSolidPart]="parts().description">{{ description }}</span>
        }
      </span>
      @if (value) {
        <span [mkSolidPart]="parts().value">{{ value }}</span>
      }
      @if (chevron ?? href !== undefined) {
        <span [mkSolidPart]="parts().chevron"><mk-solid-icon name="right" /></span>
      }
    </ng-template>
  `,
})
export class ListItem implements OnDestroy {
  /** Main text of the row. */
  @Input({ required: true }) title = '';
  /** Smaller text under the title. */
  @Input() description?: string;
  /** Text at the end, such as the current choice. */
  @Input() value?: string;
  /** Address the row leads to. */
  @Input() href?: string;
  /** Lets the row be pressed. It then emits `press`. */
  @Input({ transform: booleanAttribute }) pressable = false;
  /** Shows an arrow at the end. On by default for a row with `href`. */
  @Input() chevron?: boolean;
  /** Marks the current row. */
  @Input({ transform: booleanAttribute }) selected = false;
  /** Colors the title as a warning. */
  @Input({ transform: booleanAttribute }) destructive = false;
  /** Shows the row, but it cannot be pressed. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Fires when the row is pressed. Needs `pressable` or `href`. */
  @Output() readonly press = new EventEmitter<void>();

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  private readonly binding = createPartBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement, injectTheme());

  protected readonly parts = () =>
    connectListItem(
      { href: this.href, pressable: this.pressable, disabled: this.disabled, selected: this.selected, destructive: this.destructive },
      () => this.press.emit()
    );
  protected readonly afterRender = () => this.binding.update(this.parts().item);

  protected slot(name: string) {
    return slotIn(this.slots, name);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

/* Sidebar */

export interface SidebarItem {
  /** Identifies the row. */
  value: string;
  /** Text of the row. */
  label: string;
  /** Shows the template `<ng-template mkSolidSlot="icon" let-item="item">` at the start. */
  icon?: boolean;
  /** Small text at the end, such as a count. */
  badge?: string | number;
  /** Address of the page. The row is then a link. */
  href?: string;
  /** Shows the row, but it cannot be chosen. */
  disabled?: boolean;
}

export interface SidebarGroup {
  /** Heading of the group. */
  label?: string;
  /** Rows in order. */
  items: readonly SidebarItem[];
  /** Lets the heading fold the group. */
  collapsible?: boolean;
  /** Starts folded. */
  defaultCollapsed?: boolean;
}

/**
 * @slot header - Stays above the rows.
 * @slot footer - Stays below the rows.
 * @slot {{ item: SidebarItem }} icon - Icon at the start of a row whose item sets `icon`.
 */
@Component({
  selector: 'mk-solid-sidebar',
  standalone: true,
  imports: [Icon, PartDirective, PopupDirective, NgTemplateOutlet],
  host: { '[attr.label]': 'null', style: 'display: block' },
  template: `
    <div [mkSolidPart]="parts().root">
      <div [mkSolidPart]="parts().scrim" (click)="changeOpen(false)"></div>
      <nav [mkSolidPart]="parts().panel" [mkSolidPopup]="popup">
        @if (slot('header'); as header) {
          <div [mkSolidPart]="parts().header"><ng-container [ngTemplateOutlet]="header" /></div>
        }
        <div [mkSolidPart]="parts().content">
          @for (group of groups; track $index; let index = $index) {
            <div [mkSolidPart]="parts().group">
              @if (group.label && group.collapsible) {
                <button [mkSolidPart]="triggerOf(index)">
                  <span>{{ group.label }}</span>
                  <span [mkSolidPart]="parts().chevron"><mk-solid-icon name="right" /></span>
                </button>
              } @else if (group.label) {
                <div [mkSolidPart]="parts().getGroupLabel()">{{ group.label }}</div>
              }
              <ul [mkSolidPart]="parts().list" [id]="parts().getGroupId(index)" [attr.aria-label]="group.label" [hidden]="folded().has(index)">
                @for (item of group.items; track item.value) {
                  <li [mkSolidPart]="parts().row">
                    @if (item.href !== undefined) {
                      <a [mkSolidPart]="parts().getItem(item)"><ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ item }" /></a>
                    } @else {
                      <button [mkSolidPart]="parts().getItem(item)"><ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ item }" /></button>
                    }
                  </li>
                }
              </ul>
            </div>
          }
        </div>
        @if (slot('footer'); as footer) {
          <div [mkSolidPart]="parts().footer"><ng-container [ngTemplateOutlet]="footer" /></div>
        }
      </nav>
      <div [mkSolidPart]="parts().main"><ng-content /></div>
    </div>
    <ng-template #content let-item="item">
      @if (item.icon) {
        <span [mkSolidPart]="parts().icon"><ng-container [ngTemplateOutlet]="slot('icon')" [ngTemplateOutletContext]="{ item }" /></span>
      }
      <span [mkSolidPart]="parts().label">{{ item.label }}</span>
      @if (item.badge !== undefined) {
        <span [mkSolidPart]="parts().badge">{{ item.badge }}</span>
      }
    </ng-template>
  `,
})
export class Sidebar implements OnInit, OnChanges, AfterViewInit, OnDestroy {
  /** Name for screen readers. */
  @Input({ required: true }) label = '';
  /** Rows, in groups. */
  @Input({ required: true }) groups: readonly SidebarGroup[] = [];
  /** Chosen row. Use with `[(value)]`. */
  @Input() value?: string;
  /** Initially chosen row when nothing is bound. */
  @Input() defaultValue?: string;
  /** Open state. Use with `[(open)]`. */
  @Input() open?: boolean;
  /** Whether it starts open. On a small screen it always starts closed. */
  @Input({ transform: booleanAttribute }) defaultOpen = true;
  /** Side of the content it is on. */
  @Input() side: 'start' | 'end' = 'start';
  /** Fires with the value of the row the user chose. */
  @Output() readonly valueChange = new EventEmitter<string>();
  /**
   * Fires with `false` when the sidebar closes itself: on a small screen, after a choice, a press outside or
   * Escape. Opening it is up to you.
   */
  @Output() readonly openChange = new EventEmitter<boolean>();

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  private readonly id = `mk-sidebar-${(sequence += 1)}`;
  private readonly inputs = signal(0);
  private readonly ownValue = signal<string | undefined>(undefined);
  private readonly ownOpen = signal<boolean | undefined>(undefined);
  private readonly overlay = signal(false);
  protected readonly folded = signal<ReadonlySet<number>>(new Set());
  private query?: MediaQueryList;

  private readonly isOpen = computed(() => {
    this.inputs();
    return this.open ?? this.ownOpen() ?? this.defaultOpen;
  });

  protected readonly parts = computed(() => {
    this.inputs();
    return connectSidebar({
      id: this.id,
      label: this.label,
      value: this.value ?? this.ownValue() ?? this.defaultValue,
      open: this.isOpen(),
      side: this.side,
      onSelect: (value) => {
        this.ownValue.set(value);
        this.valueChange.emit(value);
        if (this.overlay()) this.changeOpen(false);
      },
    });
  });

  protected readonly popup = (): PopupOptions => ({
    id: `${this.id}-overlay`,
    kind: 'popover',
    open: this.overlay() && this.isOpen(),
    onRequestClose: () => this.changeOpen(false),
  });

  protected slot(name: string) {
    return slotIn(this.slots, name);
  }

  protected triggerOf(index: number) {
    return this.parts().getGroupTrigger(index, !this.folded().has(index), () => {
      const next = new Set(this.folded());
      if (!next.delete(index)) next.add(index);
      this.folded.set(next);
    });
  }

  protected changeOpen(next: boolean): void {
    if (next === this.isOpen()) return;
    this.ownOpen.set(next);
    this.openChange.emit(next);
  }

  private readonly update = () => {
    this.overlay.set(this.query!.matches);
    if (this.query!.matches) this.changeOpen(false);
  };

  ngOnInit(): void {
    this.folded.set(
      new Set(this.groups.flatMap((group, index) => (group.collapsible && group.defaultCollapsed ? [index] : [])))
    );
  }

  ngOnChanges(): void {
    this.inputs.update((version) => version + 1);
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    this.query = window.matchMedia(SIDEBAR_OVERLAY_QUERY);
    this.query.addEventListener('change', this.update);
    // After this round of rendering, whose result the change belongs to.
    queueMicrotask(this.update);
  }

  ngOnDestroy(): void {
    this.query?.removeEventListener('change', this.update);
  }
}

/* Scroll edge */

/** Softens what scrolls under a floating bar. Put it last in the scrolling area. */
@Component({
  selector: 'mk-solid-scroll-edge',
  standalone: true,
  imports: [PartDirective],
  host: { style: 'display: contents' },
  template: `
    <div [mkSolidPart]="parts().root" [style.--mk-edge-size]="parts().size">
      @for (layer of layers; track layer[0]) {
        <span [mkSolidPart]="parts().getLayer()" [style.--mk-edge-blur]="layer[0] + 'px'" [style.--mk-edge-reach]="layer[1] + '%'"></span>
      }
    </div>
  `,
})
export class ScrollEdge {
  /** Edge that the content softens towards. */
  @Input() side: 'top' | 'bottom' = 'top';
  /** How far it reaches, in pixels or as a CSS length. */
  @Input() size: number | string = 96;

  protected readonly layers = SCROLL_EDGE_LAYERS;
  protected readonly parts = () => connectScrollEdge({ side: this.side, size: this.size });
}
