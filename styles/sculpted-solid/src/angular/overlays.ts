import { booleanAttribute, Component, computed, ContentChildren, EventEmitter, Input, numberAttribute, Output, signal, ViewChild, type ElementRef, type QueryList, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import {
  createCommandPaletteMachine,
  createHoverCardMachine,
  createMenuMachine,
  type CommandItemSpec,
  type CommandPaletteEvent,
  type CommandPaletteProps,
  type CommandPaletteSnapshot,
  type DialogDismissReason,
  type FloatingAlign,
  type FloatingSide,
  type HoverCardEvent,
  type HoverCardProps,
  type HoverCardSnapshot,
  type MenuEvent,
  type MenuProps,
  type MenuSnapshot,
} from '@monok-ui/core';
import { bindHotkeys, bindSheetDrag, connectHoverCard, connectSheetGrabber, createCommandPaletteControl, createContextMenuArea, createMenuControl, groupCommands, menuLevelActions, reportUnhandledError, resolveMenuLevel, withoutNativeMenu, type DomPartProps, type FloatingPoint, type PopupOptions, type SheetDrag, type SheetDragOptions, type SheetSide } from '@monok-ui/dom';
import { createPartBinding } from './directives.js';
import { Button } from './button.js';
import { injectMessages, injectTheme } from './theme.js';
import { AfterRenderDirective, Icon, PartDirective, PopupDirective, PortalDirective, SlotDirective, type MkSlotContext } from './directives.js';
import { MachineComponent } from '@monok-ui/adapters/angular';
import { DIALOG_END, DIALOG_FOOTER, DIALOG_START, isAction, MENU_ROWS, Dialog, TriggeredComponent, type MenuEntry, type MenuItem } from './popups.js';

export type { SheetSide };

/** A panel that slides in from an edge of the screen. Takes everything a dialog takes. */
@Component({
  selector: 'mk-solid-sheet',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective, PopupDirective, PortalDirective, NgTemplateOutlet],
  host: { style: 'display: contents', '[attr.aria-label]': 'null', '[attr.title]': 'null' },
  template: `
    ${DIALOG_START}
    ${DIALOG_FOOTER}
    ${DIALOG_END}
  `,
})
export class Sheet extends Dialog {
  protected readonly __mkTheme = injectTheme();
  /** Edge of the screen it slides in from. `start` and `end` follow the reading direction. */
  @Input() side: SheetSide = 'end';
  /** Lets a sheet at the bottom be dragged down to close it. On by default with `detents`. */
  @Input() draggable?: boolean;
  /** Heights a sheet at the bottom can be dragged to, from low to high: parts of the screen up to 1, or pixels. */
  @Input() detents: readonly number[] = [];
  /** Height, as a position in `detents`. Use with `[(detent)]`. */
  @Input() detent?: number;
  /** Height it opens with. */
  @Input({ transform: numberAttribute }) defaultDetent = 0;
  /**
   * Fires with the new position in `detents` when the user changes the height by dragging or with the
   * keyboard.
   */
  @Output() readonly detentChange = new EventEmitter<number>();

  override presentation = 'sheet' as const;
  override presenceMode = 'animated' as const;
  protected override readonly view = { side: () => this.side };
  private readonly own = signal<number | undefined>(undefined);
  private drag: { panel: HTMLElement; bound: SheetDrag } | null = null;

  private readonly index = () =>
    Math.min(this.detent ?? this.own() ?? this.defaultDetent, Math.max(0, this.detents.length - 1));

  protected override grabber(): DomPartProps | null {
    if (!(this.draggable ?? this.detents.length > 0) || this.side !== 'bottom') return null;
    return connectSheetGrabber({ label: this.messages().sheetHeight, index: this.index(), count: this.detents.length });
  }

  protected override onRendered(): void {
    super.onRendered();
    const panel = this.grabber() ? this.content?.nativeElement : undefined;
    if (this.drag && this.drag.panel !== panel) {
      this.drag.bound.destroy();
      this.drag = null;
    }
    if (!panel) return;
    const options: SheetDragOptions = {
      detents: this.detents,
      index: this.index(),
      dismissible: this.closeOnBackdrop,
      onIndexChange: (index) => {
        this.own.set(index);
        this.detentChange.emit(index);
      },
      onDismiss: () => this.close(),
    };
    if (this.drag) this.drag.bound.update(options);
    else this.drag = { panel, bound: bindSheetDrag(panel, options) };
  }

  override ngOnDestroy(): void {
    this.drag?.bound.destroy();
    super.ngOnDestroy();
  }
}

/**
 * A question that has to be answered before anything else.
 *
 * @slot footer - Not used. The question has two buttons of its own.
 */
@Component({
  selector: 'mk-solid-alert-dialog',
  standalone: true,
  imports: [AfterRenderDirective, Button, Icon, PartDirective, PopupDirective, PortalDirective, NgTemplateOutlet],
  host: { style: 'display: contents', '[attr.aria-label]': 'null', '[attr.title]': 'null' },
  template: `
    ${DIALOG_START}
          <div [mkSolidPart]="parts().footer">
            <mk-solid-button variant="surface" [disabled]="pending()" (press)="close()">
              {{ cancelLabel ?? messages().cancel }}
            </mk-solid-button>
            <mk-solid-button
              [variant]="destructive ? 'danger' : 'primary'"
              [action]="run"
              [onError]="report"
              (complete)="closeDialog('programmatic')"
            >
              {{ confirmLabel ?? messages().confirm }}
            </mk-solid-button>
          </div>
    ${DIALOG_END}
  `,
})
export class AlertDialog extends Dialog {
  protected readonly __mkTheme = injectTheme();
  /** Text of the confirm button. Name the action, such as "Delete". */
  @Input() confirmLabel?: string;
  /** Text of the cancel button. */
  @Input() cancelLabel?: string;
  /** Colors the confirm button as a warning. For actions that cannot be undone. */
  @Input({ transform: booleanAttribute }) destructive = false;
  /** Runs on confirm. Return a promise and the question stays open until it resolves. */
  @Input() action?: () => void | Promise<void>;
  /** Called when `action` throws or rejects. The question then stays open. */
  @Input() onError?: (error: unknown) => void;
  /** Fires when the user presses the confirm button, right before `action` runs. */
  @Output() readonly confirm = new EventEmitter<void>();

  override closeButton = false;
  override closeOnBackdrop = false;
  /** The safe answer comes first. */
  /** Returns the element to focus on open. Defaults to the cancel button, so Enter never confirms by accident. */
  override initialFocus = (panel: HTMLElement): HTMLElement | null =>
    panel.querySelector<HTMLElement>('[data-scope="dialog"][data-part="footer"] button');
  protected override readonly view = { role: 'alertdialog' as const };
  protected readonly pending = signal(false);

  protected readonly report = (error: unknown): void => (this.onError ?? reportUnhandledError)(error);

  protected readonly run = async (): Promise<void> => {
    this.pending.set(true);
    try {
      this.confirm.emit();
      await this.action?.();
    } finally {
      this.pending.set(false);
    }
  };

  override closeDialog(reason: DialogDismissReason = 'programmatic'): void {
    // The action is already running, so leaving now would only hide it.
    if (this.pending() && reason !== 'programmatic') return;
    super.closeDialog(reason);
  }
}

/**
 * Opens a menu where the user right-clicks or presses long. The element itself is the area.
 *
 * @slot {{ item: MenuItem | MenuSubmenu }} icon - Icon before the label of an item.
 */
@Component({
  selector: 'mk-solid-context-menu',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective, PopupDirective, PortalDirective, NgTemplateOutlet],
  host: { style: 'display: block' },
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    <ng-content />
    @if (snapshot().present) {
      <div #menu mkSolidPortal [mkSolidPart]="menuPart()" [mkSolidPopup]="popup">
        ${MENU_ROWS}
      </div>
    }
  `,
})
export class ContextMenu extends MachineComponent<MenuSnapshot, MenuEvent, MenuProps> {
  protected readonly __mkTheme = injectTheme();
  /** Actions, submenus, separators and section labels. */
  @Input() items: MenuEntry[] = [];
  /** Name of the menu for screen readers. Defaults to the built-in word for actions. */
  @Input() label?: string;
  /** Leaves the browser's own menu in place. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Fires when the menu opens or closes. */
  @Output() readonly openChange = new EventEmitter<boolean>();
  /** Fires with the chosen item. Not `select`: text fields inside the area fire an event with that name. */
  @Output() readonly itemSelect = new EventEmitter<MenuItem>();

  @ViewChild('menu') private menu?: ElementRef<HTMLElement>;
  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  private readonly messages = injectMessages();
  private readonly point = signal<FloatingPoint>({ x: 0, y: 0 });
  private readonly path = signal<string[]>([]);
  private readonly area = createContextMenuArea({
    send: this.send,
    onPoint: (point) => this.point.set(point),
  });
  private readonly areaBinding = createPartBinding(this.host, this.__mkTheme);
  private readonly control = createMenuControl({
    id: this.uid,
    send: this.send,
    getTrigger: () => null,
    getSnapshot: () => this.bridge.snapshot(),
    onPathChange: (next) => {
      this.path.set(next);
      this.refresh();
    },
  });
  private focused: unknown[] = [];

  protected readonly level = computed(() => {
    this.inputs();
    return resolveMenuLevel(this.items, this.path());
  });
  protected readonly parts = computed(() =>
    this.control.connect(this.snapshot(), {
      label: this.label ?? this.messages().actions,
      level: this.level(),
      path: this.path(),
    })
  );
  protected readonly menuPart = computed(() => withoutNativeMenu(this.parts().content));
  protected readonly itemParts = computed(
    () => new Map(this.level().items.filter(isAction).map((item) => [item, this.parts().getItem(item)]))
  );
  protected readonly popup = (): PopupOptions => ({
    id: this.uid,
    kind: 'menu',
    open: this.bridge.snapshot().open,
    anchor: this.host,
    placement: { side: 'bottom', align: 'start', sideOffset: 2, point: this.point() },
    onRequestClose: (reason) => {
      if (reason === 'escape' && this.control.handleEscape()) return;
      this.send({ type: 'CLOSE' });
    },
  });

  protected override createMachine = createMenuMachine;

  protected override readProps(): MenuProps {
    return {
      items: menuLevelActions(resolveMenuLevel(this.items, this.path()).items),
      onOpenChange: (open) => {
        if (!open && this.path().length > 0) {
          this.path.set([]);
          this.refresh();
        }
        this.openChange.emit(open);
      },
      onSelect: (item) => {
        (item as MenuItem).onSelect?.();
        this.itemSelect.emit(item as MenuItem);
      },
    };
  }

  protected slot(name: string): SlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkSolidSlot === name);
  }

  protected itemContext(item: unknown): MkSlotContext {
    return { item, close: () => this.send({ type: 'CLOSE' }) };
  }

  protected override onRendered(): void {
    this.areaBinding.update(this.area.connect({ disabled: this.disabled }));
    const { open, highlightedId } = this.bridge.snapshot();
    if (!open && this.path().length > 0) {
      this.path.set([]);
      this.refresh();
    }
    const { depth, parentId } = this.level();
    const next = [open, highlightedId, this.point(), depth, parentId];
    if (next.every((value, index) => value === this.focused[index])) return;
    this.focused = next;
    this.control.focusHighlighted(this.bridge.snapshot(), this.menu?.nativeElement ?? null);
  }

  override ngOnDestroy(): void {
    this.area.destroy();
    this.areaBinding.destroy();
    super.ngOnDestroy();
  }
}

/**
 * Shows more about a link while the pointer rests on it.
 *
 * @slot mkSolidTrigger - The link the card belongs to: `<a mkSolidTrigger href="/ada">`.
 * @slot {{ close: () => void }} content - Content of the card, created each time it opens.
 */
@Component({
  selector: 'mk-solid-hover-card',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective, PopupDirective, PortalDirective, NgTemplateOutlet],
  host: { style: 'display: contents' },
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    <ng-content select="[mkSolidTrigger]" />
    @if (snapshot().open) {
      <div mkSolidPortal [mkSolidPart]="parts().content" [mkSolidPopup]="popup">
        @if (slot('content'); as slot) {
          <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="slotContext" />
        }
        <ng-content />
      </div>
    }
  `,
})
export class HoverCard extends TriggeredComponent<
  HoverCardSnapshot,
  HoverCardEvent,
  HoverCardProps
> {
  protected readonly __mkTheme = injectTheme();
  /** Turns the card off. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Time before showing, in milliseconds. */
  @Input({ transform: numberAttribute }) openDelayMs = 500;
  /** Time before hiding, in milliseconds. */
  @Input({ transform: numberAttribute }) closeDelayMs = 200;
  /** Preferred side. Flips when there is no room. */
  @Input() side: FloatingSide = 'bottom';
  /** Alignment along the link. */
  @Input() align: FloatingAlign = 'start';

  protected readonly scope = 'hover-card';
  protected readonly parts = computed(() => connectHoverCard(this.snapshot(), this.send, { id: this.uid }));
  protected readonly popup = (): PopupOptions => ({
    id: this.uid,
    kind: 'hovercard',
    open: this.bridge.snapshot().open,
    anchor: this.trigger?.element,
    placement: { side: this.side, align: this.align, sideOffset: 8 },
    onRequestClose: () => this.close(),
  });

  protected override createMachine = createHoverCardMachine;

  protected override readProps(): HoverCardProps {
    return {
      open: this.open,
      defaultOpen: this.defaultOpen,
      disabled: this.disabled,
      openDelayMs: this.openDelayMs,
      closeDelayMs: this.closeDelayMs,
      onOpenChange: (open) => this.openChange.emit(open),
    };
  }

  protected override triggerPart(): DomPartProps {
    return this.parts().trigger;
  }

  protected override close(): void {
    this.send({ type: 'ESCAPE' });
  }
}

export interface CommandItem extends CommandItemSpec {
  /** Keyboard hint after the label. Display only. */
  shortcut?: string;
  /** Runs when this command is chosen. */
  onSelect?: () => void;
}

/**
 * Finds and runs any command of the app from the keyboard.
 *
 * @slot mkSolidTrigger - Optional button that opens the palette: `<button mkSolidTrigger>`.
 * @slot {{ item: CommandItem }} icon - Icon before the label of a command.
 */
@Component({
  selector: 'mk-solid-command-palette',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective, PopupDirective, PortalDirective, NgTemplateOutlet],
  host: { style: 'display: contents' },
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    <ng-content select="[mkSolidTrigger]" />
    @if (snapshot().open) {
      <div mkSolidPortal [mkSolidPart]="parts().backdrop">
        <div [mkSolidPart]="parts().content" [mkSolidPopup]="popup">
          <div [mkSolidPart]="parts().search">
            <mk-solid-icon name="search" />
            <input [mkSolidPart]="parts().input" />
          </div>
          <div #list [mkSolidPart]="parts().listbox">
            @for (group of groups(); track group.name) {
              <div [mkSolidPart]="group.root">
                @if (group.name) {
                  <div [mkSolidPart]="group.label">{{ group.name }}</div>
                }
                @for (row of group.rows; track row.item.id) {
                  <div [mkSolidPart]="row.part">
                    @if (slot('icon'); as slot) {
                      <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="itemContext(row.item)" />
                    }
                    <span data-scope="field" data-part="text" class="mk-solid-field-text">{{ row.item.label }}</span>
                    @if (row.item.shortcut) {
                      <span [mkSolidPart]="parts().shortcut">{{ row.item.shortcut }}</span>
                    }
                  </div>
                }
              </div>
            }
          </div>
          <div [mkSolidPart]="parts().empty">{{ groups().length === 0 ? emptyLabel ?? messages().noResults : '' }}</div>
        </div>
      </div>
    }
  `,
})
export class CommandPalette extends TriggeredComponent<
  CommandPaletteSnapshot,
  CommandPaletteEvent,
  CommandPaletteProps
> {
  protected readonly __mkTheme = injectTheme();
  /** Commands to search. */
  @Input() items: CommandItem[] = [];
  /** Keys that open and close the palette from anywhere, such as `Mod+K`. */
  @Input() hotkey?: string;
  /** Search text. Use with `[(query)]`. */
  @Input() query?: string;
  /** Name of the palette for screen readers. Defaults to the built-in word for commands. */
  @Input() label?: string;
  /** Text in the empty search field. */
  @Input() placeholder?: string;
  /** Shown when nothing matches. */
  @Input() emptyLabel?: string;
  /**
   * Fires with the search text while the user types. Closing the palette does not fire it, so a bound `query`
   * keeps its text.
   */
  @Output() readonly queryChange = new EventEmitter<string>();
  /** Fires with the chosen command, after its own `onSelect`. */
  @Output() readonly select = new EventEmitter<CommandItem>();

  @ViewChild('list') private list?: ElementRef<HTMLElement>;
  protected readonly messages = injectMessages();
  private readonly control = createCommandPaletteControl({ id: this.uid, send: this.send });
  private boundHotkey?: string;
  private unbindHotkey = () => {};

  protected readonly scope = 'dialog';
  protected readonly parts = computed(() =>
    this.control.connect(this.snapshot(), {
      label: this.label ?? this.messages().commands,
      placeholder: this.placeholder ?? this.messages().commandPlaceholder,
    })
  );
  protected readonly groups = computed(() => {
    const items = this.snapshot().filteredItems as CommandItem[];
    const parts = this.parts();
    return groupCommands(items).map((group, position) => ({
      name: group.name,
      ...parts.getGroup(position, group),
      rows: group.indexes.map((index) => ({ item: items[index]!, part: parts.getItem(index) })),
    }));
  });
  protected readonly popup = (): PopupOptions => ({
    id: this.uid,
    kind: 'dialog',
    open: this.bridge.snapshot().open,
    onRequestClose: () => this.close(),
  });

  protected override createMachine = createCommandPaletteMachine;

  protected override readProps(): CommandPaletteProps {
    return {
      items: this.items,
      open: this.open,
      defaultOpen: this.defaultOpen,
      query: this.query,
      onOpenChange: (open) => this.openChange.emit(open),
      onQueryChange: (query) => this.queryChange.emit(query),
      onSelect: (item) => {
        (item as CommandItem).onSelect?.();
        this.select.emit(item as CommandItem);
      },
    };
  }

  protected override triggerPart(): DomPartProps {
    return this.parts().trigger;
  }

  protected override close(): void {
    this.send({ type: 'CLOSE' });
  }

  protected override onRendered(): void {
    super.onRendered();
    this.control.reveal(this.bridge.snapshot(), this.list?.nativeElement ?? null);
  }

  override ngOnChanges(): void {
    super.ngOnChanges();
    if (typeof window === 'undefined' || this.hotkey === this.boundHotkey) return;
    this.unbindHotkey();
    this.boundHotkey = this.hotkey;
    this.unbindHotkey = this.hotkey
      ? bindHotkeys(window, [
          { hotkey: this.hotkey, enableInInputs: true, handler: () => this.send({ type: 'TOGGLE' }) },
        ])
      : () => {};
  }

  override ngOnDestroy(): void {
    this.unbindHotkey();
    super.ngOnDestroy();
  }
}
