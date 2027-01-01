import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  ContentChildren,
  ElementRef,
  EventEmitter,
  forwardRef,
  inject,
  Input,
  numberAttribute,
  Output,
  QueryList,
  signal,
  TemplateRef,
  ViewChild,
  type AfterContentChecked,
  type AfterViewInit,
  type OnChanges,
  type OnDestroy,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { createInputMachine, type InputEvent as InputMachineEvent, type InputProps, type InputSnapshot } from '@monok-ui/core';
import {
  bindNavigationBar,
  bindTabBarMinimize,
  connectBackButton,
  connectNavigationBar,
  connectTabBar,
  connectToolbar,
  createSearchFieldControl,
  type HeadingLevel,
  type TabBarVariant,
} from '@monok-ui/dom';
import { injectMessages } from './theme.js';
import { Icon, PartDirective, SlotDirective } from './directives.js';
import { FieldComponent } from './host.js';

/** Finds the `<ng-template mkSolidSlot="…">` that the app put into a component. */
function slotIn(slots: QueryList<SlotDirective> | undefined, name: string): TemplateRef<any> | null {
  return slots?.find((item) => item.mkSolidSlot === name)?.template ?? null;
}

/* Toolbar */

export interface ToolbarItem {
  /** Identifies the button. */
  id: string;
  /** Text of the button, or its name when it has an icon. */
  label: string;
  /** Shows the template `<ng-template mkSolidSlot="icon" let-item="item">` instead of the label. */
  icon?: boolean;
  /** Turns the button into a link. */
  href?: string;
  /** Shows the button, but it cannot be pressed. */
  disabled?: boolean;
  /** Marks a button that is switched on. */
  pressed?: boolean;
  /** Called when the button is pressed. */
  onSelect?: () => void;
}

/** Buttons that share one piece of glass, `'spacer'` for the room between, or the name of a slot. */
export type ToolbarEntry = readonly ToolbarItem[] | 'spacer' | { slot: string };

/**
 * @slot {{ item: ToolbarItem }} icon - Icon of a button whose item sets `icon`. Shown instead of its label.
 */
@Component({
  selector: 'mk-solid-toolbar',
  standalone: true,
  imports: [PartDirective, NgTemplateOutlet],
  host: { '[attr.aria-label]': 'null', style: 'display: contents' },
  template: `
    <div [mkSolidPart]="parts().root">
      @for (entry of items; track $index) {
        @if (entry === 'spacer') {
          <span [mkSolidPart]="parts().spacer"></span>
        } @else if (slotOf(entry)) {
          <ng-container [ngTemplateOutlet]="slot(slotOf(entry)!)" />
        } @else {
          <div [mkSolidPart]="parts().group">
            @for (item of groupOf(entry); track item.id) {
              @if (item.href !== undefined) {
                <a [mkSolidPart]="partOf(item)"><ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ item }" /></a>
              } @else {
                <button [mkSolidPart]="partOf(item)"><ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ item }" /></button>
              }
            }
          </div>
        }
      }
    </div>
    <ng-template #content let-item="item">
      @if (item.icon) {
        <span [mkSolidPart]="parts().icon"><ng-container [ngTemplateOutlet]="slot('icon')" [ngTemplateOutletContext]="{ item }" /></span>
      } @else {
        {{ item.label }}
      }
    </ng-template>
  `,
})
export class Toolbar {
  /** What is in the bar, in order. */
  @Input({ required: true }) items: readonly ToolbarEntry[] = [];
  /** Fixes the bar to an edge of the screen. */
  @Input() placement?: 'top' | 'bottom';
  /** Name of the toolbar for screen readers. Defaults to a built-in name. */
  @Input('aria-label') ariaLabel?: string;
  /** Emits the id of the pressed button. */
  @Output() readonly select = new EventEmitter<string>();

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  private readonly messages = injectMessages();

  protected readonly parts = () =>
    connectToolbar({ label: this.ariaLabel ?? this.messages().toolbarLabel, placement: this.placement });

  protected slot(name: string) {
    return slotIn(this.slots, name);
  }

  protected slotOf(entry: ToolbarEntry): string | null {
    return typeof entry === 'object' && 'slot' in entry ? entry.slot : null;
  }

  protected groupOf(entry: ToolbarEntry): readonly ToolbarItem[] {
    return Array.isArray(entry) ? entry : [];
  }

  protected partOf(item: ToolbarItem) {
    return this.parts().getItem(item, Boolean(item.icon), () => {
      item.onSelect?.();
      this.select.emit(item.id);
    });
  }
}

/* Navigation bar */

/**
 * @slot leading - Buttons at the start, such as `<mk-solid-back-button>`. They share one piece of glass.
 * @slot trailing - Buttons at the end. They share one piece of glass.
 * @slot below - A row under the bar, such as a search field or tabs.
 */
@Component({
  selector: 'mk-solid-navigation-bar',
  standalone: true,
  imports: [PartDirective, NgTemplateOutlet],
  // The bar sticks to the area that scrolls, so its host must not be a box of its own.
  host: { '[attr.title]': 'null', style: 'display: contents' },
  template: `
    <header #bar [mkSolidPart]="parts().root">
      <div [mkSolidPart]="parts().edge"></div>
      <div [mkSolidPart]="parts().row">
        <div [mkSolidPart]="parts().leading">
          @if (slot('leading'); as leading) {
            <div [mkSolidPart]="parts().group"><ng-container [ngTemplateOutlet]="leading" /></div>
          }
        </div>
        <div [mkSolidPart]="parts().heading">
          @if (largeTitle) {
            <span [mkSolidPart]="parts().title">{{ title }}</span>
          } @else {
            <ng-container [ngTemplateOutlet]="heading" [ngTemplateOutletContext]="{ part: parts().title }" />
          }
          @if (subtitle) {
            <span [mkSolidPart]="parts().subtitle">{{ subtitle }}</span>
          }
        </div>
        <div [mkSolidPart]="parts().trailing">
          @if (slot('trailing'); as trailing) {
            <div [mkSolidPart]="parts().group"><ng-container [ngTemplateOutlet]="trailing" /></div>
          }
        </div>
      </div>
      @if (largeTitle) {
        <ng-container [ngTemplateOutlet]="heading" [ngTemplateOutletContext]="{ part: parts().large }" />
      }
      @if (slot('below'); as below) {
        <div [mkSolidPart]="parts().below"><ng-container [ngTemplateOutlet]="below" /></div>
      }
    </header>
    <ng-template #heading let-part="part">
      @switch (headingLevel) {
        @case (2) { <h2 [mkSolidPart]="part">{{ title }}</h2> }
        @case (3) { <h3 [mkSolidPart]="part">{{ title }}</h3> }
        @case (4) { <h4 [mkSolidPart]="part">{{ title }}</h4> }
        @case (5) { <h5 [mkSolidPart]="part">{{ title }}</h5> }
        @case (6) { <h6 [mkSolidPart]="part">{{ title }}</h6> }
        @default { <h1 [mkSolidPart]="part">{{ title }}</h1> }
      }
    </ng-template>
  `,
})
export class NavigationBar implements AfterViewInit, OnChanges, OnDestroy {
  /** Name of the page. */
  @Input({ required: true }) title = '';
  /** Small line under the title. */
  @Input() subtitle?: string;
  /** Shows the title large below the bar. It moves into the bar when the page scrolls. */
  @Input({ transform: booleanAttribute }) largeTitle = false;
  /** Heading level of the title. */
  @Input({ transform: numberAttribute }) headingLevel: HeadingLevel = 1;

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  @ViewChild('bar') private bar?: ElementRef<HTMLElement>;
  private readonly browser = typeof window !== 'undefined';
  private stop = () => {};

  protected readonly parts = () => connectNavigationBar({ largeTitle: this.largeTitle });

  protected slot(name: string) {
    return slotIn(this.slots, name);
  }

  private follow(): void {
    this.stop();
    if (this.browser && this.bar) this.stop = bindNavigationBar(this.bar.nativeElement);
  }

  ngAfterViewInit(): void {
    this.follow();
  }

  ngOnChanges(): void {
    // The large title is there after this change has been rendered.
    if (this.bar) queueMicrotask(() => this.follow());
  }

  ngOnDestroy(): void {
    this.bar = undefined;
    this.stop();
  }
}

@Component({
  selector: 'mk-solid-back-button',
  standalone: true,
  imports: [Icon, PartDirective, NgTemplateOutlet],
  host: { style: 'display: contents' },
  template: `
    @if (href !== undefined) {
      <a [mkSolidPart]="part()"><ng-container [ngTemplateOutlet]="content" /></a>
    } @else {
      <button [mkSolidPart]="part()"><ng-container [ngTemplateOutlet]="content" /></button>
    }
    <ng-template #content>
      <mk-solid-icon name="left" />
      @if (!hidesText()) {
        <span>{{ text() }}</span>
      }
    </ng-template>
  `,
})
export class BackButton {
  /** Name of the page before this one. */
  @Input() label?: string;
  /** Shows only the arrow. */
  @Input() iconOnly?: boolean;
  /** Address of the page before this one. The button is then a link. */
  @Input() href?: string;

  private readonly messages = injectMessages();
  protected readonly text = () => this.label ?? this.messages().back;
  protected readonly hidesText = () => this.iconOnly ?? this.label === undefined;
  protected readonly part = () => connectBackButton({ label: this.text(), href: this.href, iconOnly: this.hidesText() });
}

/* Tab bar */

export interface TabBarItem {
  /** Identifies the tab. */
  value: string;
  /** Text under the icon. */
  label: string;
  /** Shows the template `<ng-template mkSolidSlot="icon" let-item="item" let-active="active">` above the label. */
  icon?: boolean;
  /** Address of the page. The tab is then a link. */
  href?: string;
  /** A count or a short text on the icon, or `true` for a dot. Numbers above 99 show as "99+". */
  badge?: string | number | boolean;
  /** What screen readers say for the badge, such as "3 unread messages". A dot is silent without it. */
  badgeLabel?: string;
  /** Shows the tab, but it cannot be chosen. */
  disabled?: boolean;
}

/**
 * @slot action - A button of its own beside the bar, such as search.
 * @slot {{ item: TabBarItem }} icon - Icon above the label of a tab whose item sets `icon`.
 */
@Component({
  selector: 'mk-solid-tab-bar',
  standalone: true,
  imports: [PartDirective, NgTemplateOutlet],
  host: { '[attr.aria-label]': 'null', style: 'display: contents' },
  template: `
    <nav
      #root
      [mkSolidPart]="parts().root"
      [attr.data-fixed]="fixed ? '' : null"
      [style.--mk-tab-count]="parts().place?.['--mk-tab-count']"
      [style.--mk-tab-at]="parts().place?.['--mk-tab-at']"
    >
      <div [mkSolidPart]="parts().bar">
        @if (parts().ground; as ground) {
          <div [mkSolidPart]="ground"><div [mkSolidPart]="parts().surface"></div></div>
        }
        @if (parts().mark; as mark) {
          <span [mkSolidPart]="mark"></span>
        }
        @for (item of items; track item.value; let index = $index) {
          @if (index === parts().middleAt) {
            <button [mkSolidPart]="parts().middle">
              <span [mkSolidPart]="parts().disc"><ng-container [ngTemplateOutlet]="slot('action')" /></span>
              <span [mkSolidPart]="parts().middleLabel">{{ actionLabel }}</span>
            </button>
          }
          @if (item.href !== undefined) {
            <a [mkSolidPart]="parts().getTab(item)"><ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ item }" /></a>
          } @else {
            <button [mkSolidPart]="parts().getTab(item)"><ng-container [ngTemplateOutlet]="content" [ngTemplateOutletContext]="{ item }" /></button>
          }
        }
      </div>
      @if (parts().middleAt === undefined && slot('action'); as action) {
        <div [mkSolidPart]="parts().action"><ng-container [ngTemplateOutlet]="action" /></div>
      }
    </nav>
    <ng-template #content let-item="item">
      @if (item.icon) {
        <span [mkSolidPart]="parts().getIcon(item)"><ng-container [ngTemplateOutlet]="slot('icon')" [ngTemplateOutletContext]="{ item, active: item.value === current() }" /></span>
      }
      <span [mkSolidPart]="parts().getLabel(item)">{{ item.label }}</span>
      @if (parts().getBadge(item); as badge) {
        <span [mkSolidPart]="badge.part">{{ badge.text }}</span>
      }
    </ng-template>
  `,
})
export class TabBar implements AfterContentChecked, AfterViewInit, OnChanges, OnDestroy {
  /** Tabs in order. Three to five fit well. */
  @Input({ required: true }) items: readonly TabBarItem[] = [];
  /**
   * Shape of the bar. All but `capsule` are as wide as the page unless they are `floating`, and need icons:
   * - `capsule`: a floating capsule with the chosen tab filled
   * - `line`: a line on the edge slides to the chosen tab
   * - `pill`: a pill slides behind the chosen icon
   * - `swap`: the chosen icon turns into its label
   * - `expand`: the chosen tab widens and shows its label
   * - `curve`: the edge dips under the chosen icon, which rises
   * - `notch`: a cutout in the middle holds a button with the `action` template
   * - `bump`: the edge swells around a button with the `action` template
   */
  @Input() variant: TabBarVariant = 'capsule';
  /** Rounds the bar and keeps it away from the edges. A `capsule` always floats. */
  @Input({ transform: booleanAttribute }) floating = false;
  /** Name of the button in the middle, shown under it. `notch` and `bump` need it. */
  @Input() actionLabel?: string;
  /** Chosen tab. Use with `[(value)]`. With a value that no tab has, none is chosen. */
  @Input() value?: string;
  /** Initially chosen tab when nothing is bound. */
  @Input() defaultValue?: string;
  /** Fixes the bar to the bottom of the screen. */
  @Input({ transform: booleanAttribute }) fixed = false;
  /** Makes the bar small while the page scrolls down. A bar as wide as the page slides away instead. */
  @Input({ transform: booleanAttribute }) minimizeOnScroll = false;
  /** Name of the bar for screen readers. It has none when left out. */
  @Input('aria-label') ariaLabel?: string;
  /** Fires with the value of the tab the user chose. */
  @Output() readonly valueChange = new EventEmitter<string>();
  /** Emits when the chosen tab is pressed again, usually to scroll up. */
  @Output() readonly reselect = new EventEmitter<string>();
  /** Emits when the button in the middle of `notch` and `bump` is pressed. */
  @Output() readonly action = new EventEmitter<void>();

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  @ViewChild('root') private root?: ElementRef<HTMLElement>;
  private readonly own = signal<string | undefined>(undefined);
  private readonly inputs = signal(0);
  private stop = () => {};

  private readonly hasAction = signal(false);

  protected readonly current = computed(() => {
    this.inputs();
    return this.value ?? this.own() ?? this.defaultValue ?? this.items.find((item) => !item.disabled)?.value;
  });

  protected readonly parts = computed(() => {
    this.inputs();
    return connectTabBar({
      items: this.items,
      value: this.current(),
      label: this.ariaLabel,
      variant: this.variant,
      floating: this.floating,
      hasAction: this.hasAction(),
      onAction: () => this.action.emit(),
      onReselect: (value) => this.reselect.emit(value),
      onSelect: (value) => {
        this.own.set(value);
        this.valueChange.emit(value);
      },
    });
  });

  protected slot(name: string) {
    return slotIn(this.slots, name);
  }

  ngAfterContentChecked(): void {
    this.hasAction.set(Boolean(this.slot('action')));
  }

  private follow(): void {
    this.stop();
    this.stop = this.minimizeOnScroll && this.root && typeof window !== 'undefined' ? bindTabBarMinimize(this.root.nativeElement) : () => {};
  }

  ngAfterViewInit(): void {
    this.follow();
  }

  ngOnChanges(changes: Record<string, unknown> = {}): void {
    this.inputs.update((version) => version + 1);
    if ('minimizeOnScroll' in changes && this.root) this.follow();
  }

  ngOnDestroy(): void {
    this.stop();
  }
}

/* Search field */

@Component({
  selector: 'mk-solid-search-field',
  standalone: true,
  imports: [Icon, PartDirective],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => SearchField), multi: true }],
  host: { '[attr.placeholder]': 'null' },
  template: `
    <div [mkSolidPart]="parts().root">
      <div [mkSolidPart]="parts().field">
        <span [mkSolidPart]="parts().icon"><mk-solid-icon name="search" /></span>
        <input #field [mkSolidPart]="parts().input" (blur)="onTouched()" />
        @if (snapshot().value && !snapshot().disabled) {
          <button [mkSolidPart]="parts().clear"><mk-solid-icon name="close" /></button>
        }
      </div>
      @if (cancelable && (snapshot().focused || snapshot().value)) {
        <button [mkSolidPart]="parts().cancel">{{ messages().cancel }}</button>
      }
    </div>
  `,
})
export class SearchField
  extends FieldComponent<InputSnapshot, InputMachineEvent, InputProps, string>
  implements ControlValueAccessor
{
  /** Text of the field. Use with `[(value)]`, or bind the component with Angular forms. */
  @Input() value?: string;
  /** Initial text when nothing is bound. */
  @Input() defaultValue?: string;
  /** Shows a Cancel button while the field is in use. It clears the field and leaves it. */
  @Input({ transform: booleanAttribute }) cancelable = false;
  /** Text in the empty field. Defaults to the built-in word for search. */
  @Input() placeholder?: string;
  /** Blocks the field and leaves it out of form submission. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Fires with the new text each time the user changes it, also when it is cleared. */
  @Output() readonly valueChange = new EventEmitter<string>();
  /** Emits the text on Enter. */
  @Output() readonly submitted = new EventEmitter<string>();
  /** Emits after Cancel. */
  @Output() readonly cancelled = new EventEmitter<void>();

  @ViewChild('field', { static: true }) private field?: ElementRef<HTMLInputElement>;
  protected readonly messages = injectMessages();
  private readonly control = createSearchFieldControl({
    send: this.send,
    getInput: () => this.field?.nativeElement ?? null,
    onSubmit: (value) => this.submitted.emit(value),
    onCancel: () => this.cancelled.emit(),
  });

  protected readonly parts = computed(() => {
    const text = this.messages();
    return this.control.connect(this.snapshot(), {
      id: this.controlId,
      label: this.ariaLabel ?? this.label ?? text.search,
      placeholder: this.placeholder ?? text.search,
      clearLabel: text.clear,
      name: this.name,
    });
  });

  /** The real input element. */
  get element(): HTMLInputElement {
    return this.field!.nativeElement;
  }

  protected override createMachine = createInputMachine;

  protected override readProps(): InputProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      disabled: this.disabled,
      clearable: true,
      onValueChange: (value) => {
        this.valueChange.emit(value);
        this.onModelChange(value);
      },
    };
  }

  writeValue(value: string | null): void {
    this.send({ type: 'SYNC_EXTERNAL', value: value ?? '' });
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
    this.refresh();
  }
}
