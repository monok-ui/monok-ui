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
  numberAttribute,
  Output,
  QueryList,
  signal,
  type OnChanges,
  type OnDestroy,
} from '@angular/core';
import {
  createAccordionMachine,
  createPaginationMachine,
  type AccordionEvent,
  type AccordionProps,
  type AccordionSnapshot,
  type PaginationEvent,
  type PaginationProps,
  type PaginationSnapshot,
} from '@monok-ui/core';
import { connectBreadcrumb, connectPagination, connectStepper, createAccordionControl, focusRevealedBreadcrumbItem, type HeadingLevel, type StepperOrientation } from '@monok-ui/dom';
import { createPartBinding } from './directives.js';
import { MONOK_I18N, injectTheme } from './theme.js';
import { AfterRenderDirective, Icon, PartDirective, SlotDirective } from './directives.js';
import { MachineComponent } from '@monok-ui/adapters/angular';

export type { HeadingLevel, StepperOrientation };

/* Accordion */

export interface AccordionItem {
  /** Identifies the section. A template with this name fills it. */
  value: string;
  /** Heading text shown on the toggle button. */
  title: string;
  /** Text of the section. For anything richer, use `<ng-template mkGlassSlot="value-of-the-section">`. */
  content?: string;
  /** Prevents the section from being toggled or focused with arrows. */
  disabled?: boolean;
}

@Component({
  selector: 'mk-glass-accordion',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective, NgTemplateOutlet],
  host: { '[attr.id]': 'id ?? null' },
  template: `
    <ng-container [mkGlassAfterRender]="afterRender" />
    @for (item of items; track item.value; let i = $index) {
      <div [mkGlassPart]="parts().getItem(item, i)">
        @switch (headingLevel) {
          @case (1) {
            <h1 [mkGlassPart]="parts().getHeading(item, i)">
              <button [mkGlassPart]="parts().getTrigger(item, i)">
                <span [mkGlassPart]="parts().getTitle()">{{ item.title }}</span>
                <span [mkGlassPart]="parts().getIndicator(item)"><mk-glass-icon name="chevron" /></span>
              </button>
            </h1>
          }
          @case (2) {
            <h2 [mkGlassPart]="parts().getHeading(item, i)">
              <button [mkGlassPart]="parts().getTrigger(item, i)">
                <span [mkGlassPart]="parts().getTitle()">{{ item.title }}</span>
                <span [mkGlassPart]="parts().getIndicator(item)"><mk-glass-icon name="chevron" /></span>
              </button>
            </h2>
          }
          @case (4) {
            <h4 [mkGlassPart]="parts().getHeading(item, i)">
              <button [mkGlassPart]="parts().getTrigger(item, i)">
                <span [mkGlassPart]="parts().getTitle()">{{ item.title }}</span>
                <span [mkGlassPart]="parts().getIndicator(item)"><mk-glass-icon name="chevron" /></span>
              </button>
            </h4>
          }
          @case (5) {
            <h5 [mkGlassPart]="parts().getHeading(item, i)">
              <button [mkGlassPart]="parts().getTrigger(item, i)">
                <span [mkGlassPart]="parts().getTitle()">{{ item.title }}</span>
                <span [mkGlassPart]="parts().getIndicator(item)"><mk-glass-icon name="chevron" /></span>
              </button>
            </h5>
          }
          @case (6) {
            <h6 [mkGlassPart]="parts().getHeading(item, i)">
              <button [mkGlassPart]="parts().getTrigger(item, i)">
                <span [mkGlassPart]="parts().getTitle()">{{ item.title }}</span>
                <span [mkGlassPart]="parts().getIndicator(item)"><mk-glass-icon name="chevron" /></span>
              </button>
            </h6>
          }
          @default {
            <h3 [mkGlassPart]="parts().getHeading(item, i)">
              <button [mkGlassPart]="parts().getTrigger(item, i)">
                <span [mkGlassPart]="parts().getTitle()">{{ item.title }}</span>
                <span [mkGlassPart]="parts().getIndicator(item)"><mk-glass-icon name="chevron" /></span>
              </button>
            </h3>
          }
        }
        <div [mkGlassPart]="parts().getContent(item, i)">
          @if (slot(item.value); as slot) {
            <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="{ item: item, close: noop }" />
          } @else {
            {{ item.content }}
          }
        </div>
      </div>
    }
  `,
})
export class Accordion
  extends MachineComponent<AccordionSnapshot, AccordionEvent, AccordionProps>
  implements OnDestroy
{
  protected readonly __mkTheme = injectTheme();
  /** Id of the element. The ids of its buttons and sections start with it, or with a generated one. */
  @Input() id?: string;
  /** Sections rendered inside the accordion. */
  @Input({ required: true }) items: AccordionItem[] = [];
  /** Controlled expanded section values. */
  @Input() value?: string[];
  /** Initially expanded section values when uncontrolled. */
  @Input() defaultValue: string[] = [];
  /** Allows more than one section to stay open at the same time. */
  @Input({ transform: booleanAttribute }) multiple = false;
  /** Allows the last open section to be closed in single mode. */
  @Input({ transform: booleanAttribute }) collapsible = true;
  /** Heading level wrapping each section toggle button. */
  @Input({ transform: numberAttribute }) headingLevel: HeadingLevel = 3;
  /** Fires with the values of all open sections when the user opens or closes one. */
  @Output() readonly valueChange = new EventEmitter<string[]>();

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  protected readonly noop = () => {};
  private readonly binding = createPartBinding(this.host, this.__mkTheme);

  protected readonly parts = computed(() => {
    this.inputs();
    const control = createAccordionControl({
      id: this.id ?? this.uid,
      send: this.send,
      getSnapshot: () => this.bridge.snapshot(),
    });
    return control.connect(this.snapshot(), {
      items: this.items.map(({ value, disabled }) => ({ value, disabled })),
      headingLevel: this.headingLevel,
    });
  });

  protected override createMachine = createAccordionMachine;

  protected override readProps(): AccordionProps {
    return {
      items: this.items.map(({ value, disabled }) => ({ value, disabled })),
      value: this.value,
      defaultValue: this.defaultValue,
      multiple: this.multiple,
      collapsible: this.collapsible,
      onValueChange: (next) => this.valueChange.emit(next),
    };
  }

  protected override onRendered(): void {
    this.binding.update(this.parts().root);
  }

  protected slot(name: string): SlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkGlassSlot === name);
  }

  toggle(value: string): void {
    this.send({ type: 'TOGGLE', value });
  }

  override ngOnDestroy(): void {
    this.binding.destroy();
    super.ngOnDestroy();
  }
}

/* Breadcrumb */

export interface BreadcrumbItem {
  /** Text displayed for this step in the path. */
  label: string;
  /** Address of the page. The last item is the current page and never a link. */
  href?: string;
  /**
   * Called when the user activates the item. Without `href` the item is a button. The last item ignores it.
   */
  onClick?: (event: MouseEvent) => void;
}

/**
 * @slot {{ item: BreadcrumbItem; props: DomPartProps }} link - A link of your own: `<a [mkGlassPart]="props">`.
 */
@Component({
  selector: 'mk-glass-breadcrumb',
  standalone: true,
  imports: [AfterRenderDirective, Icon, PartDirective, NgTemplateOutlet],
  host: { '[attr.aria-label]': 'null' },
  template: `
    <ng-container [mkGlassAfterRender]="afterRender" />
    <nav [mkGlassPart]="parts().root">
      <ol [mkGlassPart]="parts().list">
        @for (info of parts().entries; track info.kind === 'ellipsis' ? 'ellipsis' : info.originalIndex + '-' + info.entry.label; let listIndex = $index) {
          <li [mkGlassPart]="parts().getItem(info)">
            @if (listIndex > 0) {
              <span [mkGlassPart]="parts().getSeparator()"><mk-glass-icon name="right" /></span>
            }
            @if (info.kind === 'ellipsis') {
              <button [mkGlassPart]="parts().getEllipsis(info.hiddenCount, listIndex)">…</button>
            } @else if (info.isCurrent) {
              <span [mkGlassPart]="parts().getCurrent()">{{ info.entry.label }}</span>
            } @else {
              @if (itemAt(info.originalIndex); as item) {
                @if (item.href !== undefined) {
                  @if (linkSlot(); as tpl) {
                    <ng-container
                      [ngTemplateOutlet]="tpl"
                      [ngTemplateOutletContext]="{ item: item, props: linkPart(item), close: noop }"
                    />
                  } @else {
                    <a [mkGlassPart]="linkPart(item)">{{ info.entry.label }}</a>
                  }
                } @else if (item.onClick) {
                  <button [mkGlassPart]="parts().getButton({ onClick: item.onClick })">{{ info.entry.label }}</button>
                } @else {
                  <span data-scope="breadcrumb" data-part="text" class="mk-glass-breadcrumb-text">{{ info.entry.label }}</span>
                }
              }
            }
          </li>
        }
      </ol>
    </nav>
  `,
})
export class Breadcrumb implements OnChanges {
  protected readonly __mkTheme = injectTheme();
  /** Path entries from root to the current page. */
  @Input({ required: true }) items: BreadcrumbItem[] = [];
  /** Maximum number of visible entries before collapsing middle items behind a button. */
  @Input() maxItems?: number;
  /** Accessible name for the navigation landmark. Defaults to the built-in label. */
  @Input('aria-label') ariaLabel?: string;

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly i18n = inject(MONOK_I18N);
  private readonly inputs = signal(0);
  private readonly expanded = signal(false);
  private pendingFocusIndex: number | null = null;
  protected readonly noop = () => {};

  protected readonly parts = computed(() => {
    this.inputs();
    const { locale, messages, t } = this.i18n();
    return connectBreadcrumb({
      items: this.items,
      maxItems: this.maxItems,
      expanded: this.expanded(),
      locale,
      label: this.ariaLabel ?? messages.breadcrumbLabel,
      showMoreLabel: (count) => t('showMoreItems', { count }),
      onExpand: (revealIndex) => {
        this.pendingFocusIndex = revealIndex;
        this.expanded.set(true);
      },
    });
  });

  protected readonly afterRender = () => {
    if (!this.expanded() || this.pendingFocusIndex === null) return;
    const target = this.pendingFocusIndex;
    this.pendingFocusIndex = null;
    focusRevealedBreadcrumbItem(this.host.querySelector('nav'), target);
  };

  protected itemAt(index: number): BreadcrumbItem | undefined {
    return this.items[index];
  }

  protected linkPart(item: BreadcrumbItem) {
    return this.parts().getLink({ href: item.href, onClick: item.onClick });
  }

  protected linkSlot() {
    return this.slots?.find((slot) => slot.mkGlassSlot === 'link')?.template ?? null;
  }

  ngOnChanges(): void {
    this.inputs.update((version) => version + 1);
  }
}

/* Pagination */

@Component({
  selector: 'mk-glass-pagination',
  standalone: true,
  imports: [Icon, PartDirective],
  host: { '[attr.aria-label]': 'null' },
  template: `
    <nav [mkGlassPart]="parts().root">
      <ul [mkGlassPart]="parts().list">
        <li [mkGlassPart]="parts().item">
          @if (getHref) {
            <a [mkGlassPart]="parts().previous"><mk-glass-icon name="left" /></a>
          } @else {
            <button [mkGlassPart]="parts().previous"><mk-glass-icon name="left" /></button>
          }
        </li>
        @for (token of snapshot().tokens; track token === 'ellipsis' ? 'e-' + $index : token) {
          <li [mkGlassPart]="parts().item">
            @if (token === 'ellipsis') {
              <span [mkGlassPart]="parts().ellipsis">…</span>
            } @else if (getHref) {
              <a [mkGlassPart]="parts().getPage(token)">{{ parts().formatPage(token) }}</a>
            } @else {
              <button [mkGlassPart]="parts().getPage(token)">{{ parts().formatPage(token) }}</button>
            }
          </li>
        }
        <li [mkGlassPart]="parts().item">
          @if (getHref) {
            <a [mkGlassPart]="parts().next"><mk-glass-icon name="right" /></a>
          } @else {
            <button [mkGlassPart]="parts().next"><mk-glass-icon name="right" /></button>
          }
        </li>
      </ul>
    </nav>
  `,
})
export class Pagination extends MachineComponent<
  PaginationSnapshot,
  PaginationEvent,
  PaginationProps
> {
  protected readonly __mkTheme = injectTheme();
  /** Controlled active page number (1-indexed). */
  @Input() page?: number;
  /** Initial active page when uncontrolled. */
  @Input({ transform: numberAttribute }) defaultPage = 1;
  /** Total number of items across all pages. */
  @Input({ required: true, transform: numberAttribute }) totalItems = 0;
  /** Number of items shown per page. */
  @Input({ transform: numberAttribute }) pageSize = 10;
  /** Number of neighboring pages shown on each side of the current page. */
  @Input({ transform: numberAttribute }) siblingCount = 1;
  /** Returns the URL of a page. All pages, and the arrows, are then real links. */
  @Input() getHref?: (page: number) => string;
  /** Accessible name for the navigation landmark. Defaults to the built-in label. */
  @Input('aria-label') ariaLabel?: string;
  /** Fires with the number of the page the user goes to. The first page is 1. */
  @Output() readonly pageChange = new EventEmitter<number>();

  private readonly i18n = inject(MONOK_I18N);

  protected readonly parts = computed(() => {
    this.inputs();
    const { locale, messages, t } = this.i18n();
    return connectPagination(this.snapshot(), this.send, {
      label: this.ariaLabel ?? messages.paginationLabel,
      previousLabel: messages.previousPage,
      nextLabel: messages.nextPage,
      pageLabel: (formatted) => t('pageLabel', { page: formatted }),
      locale,
      getHref: this.getHref,
    });
  });

  protected override createMachine = createPaginationMachine;

  protected override readProps(): PaginationProps {
    return {
      page: this.page,
      defaultPage: this.defaultPage,
      totalItems: this.totalItems,
      pageSize: this.pageSize,
      siblingCount: this.siblingCount,
      onPageChange: (next) => this.pageChange.emit(next),
    };
  }
}

/* Stepper */

export interface StepperStep {
  /** Unique identifier for this step. */
  id: string;
  /** Short title shown beside or below the step marker. */
  label: string;
  /** Optional supporting line explaining the step. */
  description?: string;
}

@Component({
  selector: 'mk-glass-stepper',
  standalone: true,
  imports: [Icon, PartDirective],
  host: { '[attr.aria-label]': 'null' },
  template: `
    <ol [mkGlassPart]="parts().root">
      @for (step of steps; track step.id; let i = $index) {
        @let sp = parts().getStep(i);
        <li [mkGlassPart]="sp.item">
          @if (sp.interactive) {
            <button [mkGlassPart]="sp.step">
              <span [mkGlassPart]="sp.indicator">
                @if (sp.state === 'complete') {
                  <mk-glass-icon name="check" />
                } @else {
                  {{ sp.numberText }}
                }
              </span>
              <span [mkGlassPart]="sp.content">
                <span [mkGlassPart]="sp.label">{{ step.label }}<span [mkGlassPart]="sp.status">, {{ sp.statusText }}</span></span>
                @if (step.description) {
                  <span [mkGlassPart]="sp.description">{{ step.description }}</span>
                }
              </span>
            </button>
          } @else {
            <div [mkGlassPart]="sp.step">
              <span [mkGlassPart]="sp.indicator">
                @if (sp.state === 'complete') {
                  <mk-glass-icon name="check" />
                } @else {
                  {{ sp.numberText }}
                }
              </span>
              <span [mkGlassPart]="sp.content">
                <span [mkGlassPart]="sp.label">{{ step.label }}<span [mkGlassPart]="sp.status">, {{ sp.statusText }}</span></span>
                @if (step.description) {
                  <span [mkGlassPart]="sp.description">{{ step.description }}</span>
                }
              </span>
            </div>
          }
          @if (sp.showConnector) {
            <span [mkGlassPart]="sp.connector"></span>
          }
        </li>
      }
    </ol>
  `,
})
export class Stepper implements OnChanges {
  protected readonly __mkTheme = injectTheme();
  /** Ordered list of task steps to display. */
  @Input({ required: true }) steps: StepperStep[] = [];
  /** Zero-based index of the active step. */
  @Input({ required: true, transform: numberAttribute }) current = 0;
  /** Layout direction for the step sequence. */
  @Input() orientation: StepperOrientation = 'horizontal';
  /** Accessible name for the list. Defaults to the built-in progress label. */
  @Input('aria-label') ariaLabel?: string;
  /** Fires for a finished step. Without a listener, steps are not buttons. */
  @Output() readonly stepClick = new EventEmitter<{ index: number; step: StepperStep }>();

  private readonly i18n = inject(MONOK_I18N);
  private readonly inputs = signal(0);

  protected readonly parts = computed(() => {
    this.inputs();
    const { locale, messages } = this.i18n();
    return connectStepper({
      steps: this.steps,
      current: this.current,
      orientation: this.orientation,
      label: this.ariaLabel ?? messages.stepperLabel,
      locale,
      statusLabels: {
        complete: messages.stepComplete,
        current: messages.stepCurrent,
        upcoming: messages.stepUpcoming,
      },
      onStepClick: this.stepClick.observed
        ? (index) => {
            const step = this.steps[index];
            if (!step) return;
            this.stepClick.emit({ index, step });
          }
        : undefined,
    });
  });

  ngOnChanges(): void {
    this.inputs.update((version) => version + 1);
  }
}
