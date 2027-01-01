import { booleanAttribute, Component, computed, ContentChild, ContentChildren, Directive, ElementRef, EventEmitter, inject, Input, numberAttribute, Output, ViewChild, ViewContainerRef, type AfterViewChecked, type ComponentRef, type OnChanges, type QueryList } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  createDialogMachine,
  createMenuMachine,
  createPopoverMachine,
  createTooltipMachine,
  type DialogDismissReason,
  type DialogEvent,
  type DialogPresentation,
  type DialogProps,
  type DialogSnapshot,
  type FloatingAlign,
  type FloatingSide,
  type MenuEvent,
  type MenuItemSpec,
  type MenuProps,
  type MenuSnapshot,
  type PopoverEvent,
  type PopoverProps,
  type PopoverSnapshot,
  type PresenceMode,
  type TooltipEvent,
  type TooltipMachine,
  type TooltipProps,
  type TooltipSnapshot,
} from '@monok-ui/core';
import { connectPopover, connectTooltip, createDialogControl, createMenuControl, finishDialogPhase, menuLevelActions, resolveMenuLevel, resolveTriggerElement, type DomPartProps, type PartBinding, type PopupOptions, type SheetSide } from '@monok-ui/dom';
import { createPartBinding } from './directives.js';
import { injectMessages, injectTheme } from './theme.js';
import { AfterRenderDirective, Icon, PartDirective, PopupDirective, PortalDirective, SlotDirective, TriggerDirective, type MkSlotContext } from './directives.js';
import { MachineComponent } from '@monok-ui/adapters/angular';
import { signal } from '@angular/core';

/** What menus, popovers and dialogs have in common: a trigger, slots and an open state. */
@Directive()
export abstract class TriggeredComponent<TSnapshot, TEvent, TProps> extends MachineComponent<
  TSnapshot,
  TEvent,
  TProps
> {
  /** Open state. Use with `[(open)]`. */
  @Input() open?: boolean;
  /** Opens it on first render. */
  @Input({ transform: booleanAttribute }) defaultOpen = false;
  /** Fires when it opens or closes. */
  @Output() readonly openChange = new EventEmitter<boolean>();

  @ContentChild(TriggerDirective) protected trigger?: TriggerDirective;
  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;

  protected abstract readonly scope: string;
  protected abstract triggerPart(): DomPartProps;
  protected abstract close(): void;

  protected slot(name: string): SlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkGlassSlot === name);
  }

  protected readonly slotContext: MkSlotContext = { item: undefined, close: () => this.close() };

  protected itemContext(item: unknown): MkSlotContext {
    return { ...this.slotContext, item };
  }

  protected override onRendered(): void {
    this.trigger?.apply(this.triggerPart(), this.scope);
  }
}

export interface MenuItem extends MenuItemSpec {
  /** Can be omitted. Use `separator`, `label`, or `submenu` entries to organize actions. */
  type?: 'item';
  /** Keyboard hint after the label. Display only. */
  shortcut?: string;
  /** Runs when this item is chosen. */
  onSelect?: () => void;
}

export interface MenuSubmenu extends MenuItemSpec {
  type: 'submenu';
  /** Entries shown in place when the submenu opens. */
  items: MenuEntry[];
}

export type MenuEntry =
  | MenuItem
  | MenuSubmenu
  | { type: 'separator' }
  | { type: 'label'; label: string };

export const isAction = (entry: MenuEntry): entry is MenuItem | MenuSubmenu =>
  entry.type !== 'separator' && entry.type !== 'label';

/** The rows of a menu, the same for the dropdown menu and the context menu. */
export const MENU_ROWS = `
  @if (level().title; as title) {
    <div [mkGlassPart]="parts().submenuTitle">
      <span data-scope="field" data-part="text" class="mk-glass-field-text">{{ title }}</span>
      <span [mkGlassPart]="parts().chevron"><mk-glass-icon name="chevron" /></span>
    </div>
    <div [mkGlassPart]="parts().separator"></div>
  }
  @for (entry of level().items; track $index) {
    @if (entry.type === 'separator') {
      <div [mkGlassPart]="parts().separator"></div>
    } @else if (entry.type === 'label') {
      <div [mkGlassPart]="parts().label">{{ entry.label }}</div>
    } @else {
      <div [mkGlassPart]="itemParts().get(entry)!">
        @if (slot('icon'); as slot) {
          <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="itemContext(entry)" />
        }
        <span data-scope="field" data-part="text" class="mk-glass-field-text">{{ entry.label }}</span>
        @if (entry.type === 'submenu') {
          <span [mkGlassPart]="parts().chevron"><mk-glass-icon name="right" /></span>
        } @else if (entry.shortcut) {
          <span data-scope="menu" data-part="shortcut" class="mk-glass-menu-shortcut">{{ entry.shortcut }}</span>
        }
      </div>
    }
  }
`;

/**
 * @slot mkGlassTrigger - Button that opens the menu: `<button mkGlassTrigger>`.
 * @slot {{ item: MenuItem | MenuSubmenu }} icon - Icon before the label of an item.
 */
@Component({
  selector: 'mk-glass-dropdown-menu',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective, PopupDirective, PortalDirective, NgTemplateOutlet],
  host: { style: 'display: contents' },
  template: `
    <ng-container [mkGlassAfterRender]="afterRender" />
    <ng-content select="[mkGlassTrigger]" />
    @if (snapshot().present) {
      <div #menu mkGlassPortal [mkGlassPart]="parts().content" [mkGlassPopup]="popup">
        ${MENU_ROWS}
      </div>
    }
  `,
})
export class DropdownMenu extends TriggeredComponent<MenuSnapshot, MenuEvent, MenuProps> {
  /** Actions, submenus, separators and section labels. */
  @Input() items: MenuEntry[] = [];
  /** Preferred side. Flips when there is no room. */
  @Input() side: FloatingSide = 'bottom';
  /** Alignment along the trigger. */
  @Input() align: FloatingAlign = 'start';
  /** Gap between trigger and menu, in pixels. */
  @Input({ transform: numberAttribute }) sideOffset = 6;
  /** Fires with the chosen item, after its own `onSelect`. */
  @Output() readonly select = new EventEmitter<MenuItem>();

  @ViewChild('menu') private menu?: ElementRef<HTMLElement>;
  private readonly path = signal<string[]>([]);
  private focused: unknown[] = [];
  private readonly control = createMenuControl({
    id: this.uid,
    send: this.send,
    getTrigger: () => this.trigger?.element ?? null,
    getSnapshot: () => this.bridge.snapshot(),
    onPathChange: (next) => {
      this.path.set(next);
      this.refresh();
    },
  });

  protected readonly scope = 'menu';
  protected readonly level = computed(() => {
    this.inputs();
    return resolveMenuLevel(this.items, this.path());
  });
  protected readonly parts = computed(() =>
    this.control.connect(this.snapshot(), { level: this.level(), path: this.path() })
  );
  protected readonly itemParts = computed(
    () => new Map(this.level().items.filter(isAction).map((item) => [item, this.parts().getItem(item)]))
  );
  protected readonly popup = (): PopupOptions => ({
    id: this.uid,
    kind: 'menu',
    open: this.bridge.snapshot().open,
    anchor: this.trigger?.element,
    placement: { side: this.side, align: this.align, sideOffset: this.sideOffset },
    onRequestClose: (reason) => {
      if (reason === 'escape' && this.control.handleEscape()) return;
      this.close();
    },
  });

  protected override createMachine = createMenuMachine;

  protected override readProps(): MenuProps {
    return {
      items: menuLevelActions(resolveMenuLevel(this.items, this.path()).items),
      open: this.open,
      defaultOpen: this.defaultOpen,
      onOpenChange: (open) => {
        if (!open && this.path().length > 0) {
          this.path.set([]);
          this.refresh();
        }
        this.openChange.emit(open);
      },
      onSelect: (item) => {
        (item as MenuItem).onSelect?.();
        this.select.emit(item as MenuItem);
      },
    };
  }

  override ngOnChanges(): void {
    if (this.open === false && this.path().length > 0) this.path.set([]);
    super.ngOnChanges();
  }

  protected override triggerPart(): DomPartProps {
    return this.parts().trigger;
  }

  protected override close(): void {
    this.send({ type: 'CLOSE' });
  }

  protected override onRendered(): void {
    super.onRendered();
    const { open, highlightedId } = this.bridge.snapshot();
    if (!open && this.path().length > 0) {
      this.path.set([]);
      this.refresh();
    }
    const { depth, parentId } = this.level();
    const next = [open, highlightedId, depth, parentId];
    if (next.every((value, index) => value === this.focused[index])) return;
    this.focused = next;
    this.control.focusHighlighted(this.bridge.snapshot(), this.menu?.nativeElement ?? null);
  }
}

/**
 * @slot mkGlassTrigger - Button that opens the popover: `<button mkGlassTrigger>`.
 * @slot {{ close: () => void }} content - Content of the popover, created each time it opens.
 */
@Component({
  selector: 'mk-glass-popover',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective, PopupDirective, PortalDirective, NgTemplateOutlet],
  host: { style: 'display: contents', '[attr.aria-label]': 'null' },
  template: `
    <ng-container [mkGlassAfterRender]="afterRender" />
    <ng-content select="[mkGlassTrigger]" />
    @if (snapshot().present) {
      <div mkGlassPortal [mkGlassPart]="parts().content" [mkGlassPopup]="popup">
        @if (slot('content'); as slot) {
          <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="slotContext" />
        }
        <ng-content />
      </div>
    }
  `,
})
export class Popover extends TriggeredComponent<
  PopoverSnapshot,
  PopoverEvent,
  PopoverProps
> {
  /** Preferred side. Flips when there is no room. */
  @Input() side: FloatingSide = 'bottom';
  /** Alignment along the trigger. */
  @Input() align: FloatingAlign = 'start';
  /** Gap between trigger and popover, in pixels. */
  @Input({ transform: numberAttribute }) sideOffset = 8;
  /** Returns the element to focus on open. Defaults to the first focusable element. */
  @Input() initialFocus?: () => HTMLElement | null | undefined;
  /** Name of the popover for screen readers. Without it, the trigger names the popover. */
  @Input('aria-label') ariaLabel?: string;

  protected readonly scope = 'popover';
  protected readonly parts = computed(() =>
    connectPopover(this.snapshot(), this.send, {
      id: this.uid,
      triggerId: this.trigger?.element.id,
      ariaLabel: this.ariaLabel,
    })
  );
  protected readonly popup = (): PopupOptions => ({
    id: this.uid,
    kind: 'popover',
    open: this.bridge.snapshot().open,
    anchor: this.trigger?.element,
    placement: { side: this.side, align: this.align, sideOffset: this.sideOffset },
    initialFocus: this.initialFocus,
    onRequestClose: () => this.close(),
  });

  protected override createMachine = createPopoverMachine;

  protected override readProps(): PopoverProps {
    return {
      open: this.open,
      defaultOpen: this.defaultOpen,
      onOpenChange: (open) => this.openChange.emit(open),
    };
  }

  protected override triggerPart(): DomPartProps {
    return this.parts().trigger;
  }

  protected override close(): void {
    this.send({ type: 'CLOSE' });
  }
}

/** The panel around the footer, the same for the dialog, the sheet and the alert dialog. */
export const DIALOG_START = `
    <ng-container [mkGlassAfterRender]="afterRender" />
    <ng-content select="[mkGlassTrigger]" />
    @if (snapshot().present) {
      <div mkGlassPortal [mkGlassPart]="parts().backdrop">
        <div #content [mkGlassPart]="parts().content" [mkGlassPopup]="popup" [attr.data-size]="size" [attr.aria-label]="ariaLabel" [attr.data-action-sheet]="isActionSheet ? 'true' : null">
          @if (title) {
            <h2 [mkGlassPart]="parts().title">{{ title }}</h2>
          }
          @if (description) {
            <p [mkGlassPart]="parts().description">{{ description }}</p>
          }
          @if (grabber(); as grabber) {
            <div [mkGlassPart]="grabber"></div>
          }
          @if (slot('content'); as slot) {
            <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="slotContext" />
          }
          <ng-content />
`;
export const DIALOG_END = `
          @if (closeButton) {
            <button [mkGlassPart]="parts().closeTrigger"><mk-glass-icon name="close" /></button>
          }
        </div>
      </div>
    }
`;
export const DIALOG_FOOTER = `
          @if (slot('footer'); as slot) {
            <div [mkGlassPart]="parts().footer">
              <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="slotContext" />
            </div>
          }
`;

/**
 * @slot mkGlassTrigger - Optional button that opens it: `<button mkGlassTrigger>`.
 * @slot {{ close: () => void }} content - Content under the description, created each time it opens.
 * @slot {{ close: () => void }} footer - Action row at the bottom.
 */
@Component({
  selector: 'mk-glass-dialog',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective, PopupDirective, PortalDirective, NgTemplateOutlet],
  host: { style: 'display: contents', '[attr.aria-label]': 'null', '[attr.title]': 'null' },
  template: `
    ${DIALOG_START}
    ${DIALOG_FOOTER}
    ${DIALOG_END}
  `,
})
export class Dialog extends TriggeredComponent<DialogSnapshot, DialogEvent, DialogProps> {
  /** Heading, also used as the accessible name. Without it, pass `aria-label`. */
  @Input() title?: string;
  /** One or two sentences under the title. */
  @Input() description?: string;
  /** Maximum width: 400, 520 or 720 pixels. `full` covers the screen. */
  @Input() size: 'sm' | 'md' | 'lg' | 'full' = 'sm';
  /** `sheet` attaches the panel to the bottom edge. */
  @Input() presentation: DialogPresentation = 'dialog';
  /** Shows the close button in the corner. */
  @Input() closeButton = true;
  /** Closes when the backdrop is clicked. */
  @Input() closeOnBackdrop = true;
  /** Closes on Escape. */
  @Input() closeOnEscape = true;
  /** `animated` keeps the panel mounted until its closing animation ends. */
  @Input() presenceMode: PresenceMode = 'immediate';
  /** Returns the element to focus on open. Defaults to the first focusable element. */
  @Input() initialFocus?: (panel: HTMLElement) => HTMLElement | null | undefined;
  /** Name for screen readers when there is no `title`. */
  @Input('aria-label') ariaLabel?: string;
  /** Fires when something asks the dialog to close, with the reason. */
  @Output() readonly closed = new EventEmitter<DialogDismissReason>();

  protected readonly messages = injectMessages();
  /** Set by the sheet and the alert dialog. */
  protected readonly view: { side?: () => SheetSide; role?: 'alertdialog' } = {};
  /** Set by the action sheet. */
  protected readonly isActionSheet: boolean = false;
  /** Set by a sheet that can be dragged. */
  protected grabber(): DomPartProps | null {
    return null;
  }
  private readonly control = createDialogControl({ id: this.uid, send: this.send });
  @ViewChild('content') protected content?: ElementRef<HTMLElement>;
  private finished = 0;

  protected readonly scope = 'dialog';
  protected readonly parts = computed(() =>
    this.control.connect(this.snapshot(), {
      hasTitle: Boolean(this.title),
      hasDescription: Boolean(this.description),
      closeLabel: this.messages().close,
      side: this.view.side?.(),
      role: this.view.role,
    })
  );
  protected readonly popup = (): PopupOptions => ({
    id: this.uid,
    kind: 'dialog',
    open: this.bridge.snapshot().open,
    anchor: this.trigger?.element,
    closeOnEscape: this.closeOnEscape,
    initialFocus: this.initialFocus,
    onRequestClose: () => this.closeDialog('escape'),
  });

  protected override createMachine = createDialogMachine;

  protected override readProps(): DialogProps {
    return {
      open: this.open,
      defaultOpen: this.defaultOpen,
      presentation: this.presentation,
      closeOnBackdrop: this.closeOnBackdrop,
      closeOnEscape: this.closeOnEscape,
      presenceMode: this.presenceMode,
      onOpenChange: (open, reason) => {
        this.openChange.emit(open);
        if (!open) this.closed.emit(reason ?? 'programmatic');
      },
    };
  }

  protected override triggerPart(): DomPartProps {
    return this.parts().trigger;
  }

  protected override close(): void {
    this.closeDialog('close-trigger');
  }

  protected override onRendered(): void {
    super.onRendered();
    const snapshot = this.bridge.snapshot();
    if (snapshot.transitionId === this.finished) return;
    this.finished = snapshot.transitionId;
    finishDialogPhase(this.content?.nativeElement ?? null, snapshot, this.send);
  }

  openDialog(): void {
    this.send({ type: 'OPEN' });
  }

  closeDialog(reason: DialogDismissReason = 'programmatic'): void {
    this.send({ type: 'REQUEST_CLOSE', reason });
  }
}

/** Rendered by `mkTooltip`. Not meant to be used on its own. */
@Component({
  selector: 'mk-glass-tooltip-panel',
  standalone: true,
  imports: [PartDirective, PopupDirective, PortalDirective],
  host: { style: 'display: contents' },
  template: `
    @if (part) {
      <div mkGlassPortal [mkGlassPart]="part" [mkGlassPopup]="popup">{{ text }}</div>
    }
  `,
})
export class TooltipPanel {
  @Input() part?: DomPartProps;
  @Input() popup!: () => PopupOptions;
  @Input() text = '';
}

/** Names a control on hover or keyboard focus: `<mk-glass-button mkTooltip="Copies the link">`. */
@Directive({ selector: '[mkGlassTooltip]', standalone: true })
export class TooltipDirective
  extends MachineComponent<TooltipSnapshot, TooltipEvent, TooltipProps>
  implements OnChanges, AfterViewChecked
{
  /** Short text. Never put the only copy of important information here. */
  @Input({ required: true }) mkTooltip = '';
  /** Turns the tooltip off. */
  @Input({ transform: booleanAttribute }) tooltipDisabled = false;
  /** Hover time before showing, in milliseconds. Keyboard focus shows it at once. */
  @Input({ transform: numberAttribute }) tooltipOpenDelayMs?: number;
  /** Time before hiding, in milliseconds. */
  @Input({ transform: numberAttribute }) tooltipCloseDelayMs?: number;
  /** Preferred side. Flips when there is no room. */
  @Input() tooltipSide: FloatingSide = 'top';
  /** Alignment along the element. */
  @Input() tooltipAlign: FloatingAlign = 'center';

  private readonly container = inject(ViewContainerRef);
  private readonly __mkTheme = injectTheme();
  private panel: ComponentRef<TooltipPanel> | null = null;
  private binding: PartBinding | null = null;
  private target: HTMLElement | null = null;
  private stop = () => {};

  private machine?: TooltipMachine;

  protected override createMachine(props: TooltipProps): TooltipMachine {
    return (this.machine = createTooltipMachine(props));
  }

  override ngOnInit(): void {
    super.ngOnInit();
    // Subscribed after the bridge, so its signal is up to date when this renders.
    this.stop = this.machine!.subscribe(() => this.render());
  }

  protected override readProps(): TooltipProps {
    return {
      disabled: this.tooltipDisabled,
      openDelayMs: this.tooltipOpenDelayMs,
      closeDelayMs: this.tooltipCloseDelayMs,
    };
  }

  private readonly popup = (): PopupOptions => ({
    id: this.uid,
    kind: 'tooltip',
    open: this.bridge.snapshot().open,
    anchor: this.target,
    placement: { side: this.tooltipSide, align: this.tooltipAlign, sideOffset: 8 },
    onRequestClose: () => this.send({ type: 'ESCAPE' }),
  });

  private render(): void {
    if (!this.binding) return;
    const snapshot = this.bridge.snapshot();
    const parts = connectTooltip(snapshot, this.send, { id: this.uid });
    this.binding.update(parts.trigger);
    if (!snapshot.open) {
      this.panel?.destroy();
      this.panel = null;
      return;
    }
    this.panel ??= this.container.createComponent(TooltipPanel);
    this.panel.setInput('part', parts.content);
    this.panel.setInput('popup', this.popup);
    this.panel.setInput('text', this.mkTooltip);
    this.panel.changeDetectorRef.detectChanges();
  }

  ngAfterViewChecked(): void {
    if (this.binding) return;
    this.target = resolveTriggerElement(this.host);
    this.binding = createPartBinding(this.target, this.__mkTheme);
    this.render();
  }

  override ngOnDestroy(): void {
    this.stop();
    this.panel?.destroy();
    this.binding?.destroy();
    super.ngOnDestroy();
  }
}
