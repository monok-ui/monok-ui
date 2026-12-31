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
  ViewChild,
  type OnChanges,
  type OnDestroy,
} from '@angular/core';
import type { PullRefreshSnapshot } from '@monok-ui/core';
import {
  createNotificationControl,
  createPageControlController,
  createPartBinding,
  createPullToRefreshControl,
} from '@monok-ui/dom';
import { MkSpinnerComponent } from './display.js';
import { injectMessages, MONOK_I18N } from './i18n.js';
import { MkAfterRenderDirective, MkPartDirective, MkPortalDirective, MkSlotDirective } from './internal/directives.js';

/* PageControl */

@Component({
  selector: 'mk-page-control',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective],
  host: { '[attr.aria-label]': 'null' },
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    <div [mkPart]="parts().track">
      @for (dot of parts().dots; track dot.index) {
        <span [mkPart]="parts().getDot(dot)"></span>
      }
    </div>
  `,
})
export class MkPageControlComponent implements OnChanges, OnDestroy {
  /** Total number of pages represented by the dots. */
  @Input({ required: true, transform: numberAttribute }) count = 0;
  /** Controlled active page index (0-based). */
  @Input() page?: number;
  /** Initial active page index when uncontrolled (0-based). */
  @Input({ transform: numberAttribute }) defaultPage = 0;
  /** Accessible name for the slider. Defaults to the built-in pagination label. */
  @Input('aria-label') ariaLabel?: string;
  /** Emitted with the next 0-based page index when changed. */
  @Output() readonly pageChange = new EventEmitter<number>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly binding = createPartBinding(this.host);
  private readonly i18n = inject(MONOK_I18N);
  private readonly ownPage = signal(0);
  private readonly inputs = signal(0);
  private initializedDefault = false;

  private readonly controller = createPageControlController({
    onPageChange: (next) => {
      if (this.page === undefined) this.ownPage.set(next);
      this.pageChange.emit(next);
    },
  });

  protected readonly parts = computed(() => {
    this.inputs();
    const { messages, t } = this.i18n();
    const safeCount = Math.max(0, Math.floor(Number.isFinite(this.count) ? this.count : 0));
    const rawPage = this.page !== undefined ? this.page : this.ownPage();
    const activePage = safeCount === 0 ? 0 : Math.min(safeCount - 1, Math.max(0, Math.floor(rawPage)));
    const valueText =
      safeCount > 0 ? t('pageIndicator', { page: activePage + 1, pageCount: safeCount }) : '';
    return this.controller.connect({
      count: safeCount,
      page: activePage,
      label: this.ariaLabel ?? messages.paginationLabel,
      valueText,
      onPageChange: (next) => {
        if (this.page === undefined) this.ownPage.set(next);
        this.pageChange.emit(next);
      },
    });
  });

  protected readonly afterRender = () => {
    this.controller.setElement(this.host);
    this.binding.update(this.parts().root);
  };

  ngOnChanges(): void {
    if (!this.initializedDefault) {
      this.initializedDefault = true;
      this.ownPage.set(this.defaultPage);
    }
    this.inputs.update((version) => version + 1);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

/* PullToRefresh */

@Component({
  selector: 'mk-pull-to-refresh',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective, MkSpinnerComponent],
  host: { style: 'display: block' },
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    <button [mkPart]="parts().refreshButton">{{ messages().refresh }}</button>
    <div [mkPart]="parts().announcement">{{ snapshot().refreshing ? messages().loading : '' }}</div>
    <div #indicatorEl [mkPart]="parts().indicator">
      <mk-spinner [label]="messages().loading" />
    </div>
    <div #contentEl [mkPart]="parts().content">
      <ng-content />
    </div>
  `,
})
export class MkPullToRefreshComponent implements OnChanges, OnDestroy {
  /** Async callback invoked when a pull crosses the threshold or the refresh button is activated. */
  @Input({ required: true }) onRefresh: () => void | Promise<void> = () => {};
  /** Disables pulling and the keyboard refresh button. */
  @Input({ transform: booleanAttribute }) disabled = false;

  @ViewChild('contentEl') private contentEl?: ElementRef<HTMLElement>;
  @ViewChild('indicatorEl') private indicatorEl?: ElementRef<HTMLElement>;

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly binding = createPartBinding(this.host);
  protected readonly messages = injectMessages();
  private readonly inputs = signal(0);

  protected readonly snapshot = signal<PullRefreshSnapshot>({
    phase: 'idle',
    distancePx: 0,
    progress: 0,
    armed: false,
    refreshing: false,
  });

  private readonly control = createPullToRefreshControl({
    onRefresh: () => this.onRefresh(),
    onSnapshot: (next) => this.snapshot.set(next),
  });

  protected readonly parts = computed(() => {
    this.inputs();
    return this.control.connect(this.snapshot(), { disabled: this.disabled });
  });

  protected readonly afterRender = () => {
    this.binding.update(this.parts().root);
    this.control.setDisabled(this.disabled);
    this.control.setElements({
      root: this.host,
      content: this.contentEl?.nativeElement ?? null,
      indicator: this.indicatorEl?.nativeElement ?? null,
    });
  };

  ngOnChanges(): void {
    this.control.setDisabled(this.disabled);
    this.inputs.update((version) => version + 1);
  }

  ngOnDestroy(): void {
    this.control.destroy();
    this.binding.destroy();
  }
}

/* Notification */

/**
 * @slot icon - Icon at the start of the banner.
 */
@Component({
  selector: 'mk-notification',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective, MkPortalDirective, NgTemplateOutlet],
  host: { style: 'display: contents', '[attr.title]': 'null' },
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    @if (isOpen()) {
      <div #rootEl mkPortal="exempt" [mkPart]="parts().root">
        @if (hasPress()) {
          <button [mkPart]="parts().body">
            @if (slot('icon'); as iconTpl) {
              <span [mkPart]="parts().icon"><ng-container [ngTemplateOutlet]="iconTpl" /></span>
            }
            <span [mkPart]="parts().content">
              @if (title || time) {
                <span [mkPart]="parts().header">
                  @if (title) {
                    <span [mkPart]="parts().title">{{ title }}</span>
                  }
                  @if (time) {
                    <span [mkPart]="parts().time">{{ time }}</span>
                  }
                </span>
              }
              @if (description) {
                <span [mkPart]="parts().description">{{ description }}</span>
              }
            </span>
          </button>
        } @else {
          <div [mkPart]="parts().body">
            @if (slot('icon'); as iconTpl) {
              <span [mkPart]="parts().icon"><ng-container [ngTemplateOutlet]="iconTpl" /></span>
            }
            <span [mkPart]="parts().content">
              @if (title || time) {
                <span [mkPart]="parts().header">
                  @if (title) {
                    <span [mkPart]="parts().title">{{ title }}</span>
                  }
                  @if (time) {
                    <span [mkPart]="parts().time">{{ time }}</span>
                  }
                </span>
              }
              @if (description) {
                <span [mkPart]="parts().description">{{ description }}</span>
              }
            </span>
          </div>
        }
      </div>
    }
  `,
})
export class MkNotificationComponent implements OnChanges, OnDestroy {
  /** Controlled open state. */
  @Input() open?: boolean;
  /** Opens the notification on first render when uncontrolled. */
  @Input({ transform: booleanAttribute }) defaultOpen = false;
  /** Short headline text in the banner. */
  @Input() title?: string;
  /** Supporting message under the title. */
  @Input() description?: string;
  /** Small timestamp label at the end of the title row. */
  @Input() time?: string;
  /** Auto-dismiss delay in milliseconds; `0` keeps the banner visible. */
  @Input({ transform: numberAttribute }) durationMs = 4000;
  /** Emitted when the notification opens, times out, or is dismissed by swiping up. */
  @Output() readonly openChange = new EventEmitter<boolean>();
  /** Makes the banner interactive as a button when listened to. */
  @Output() readonly press = new EventEmitter<void>();

  @ViewChild('rootEl') private rootEl?: ElementRef<HTMLElement>;
  @ContentChildren(MkSlotDirective) private slots?: QueryList<MkSlotDirective>;

  private readonly messages = injectMessages();
  private readonly ownOpen = signal(false);
  private readonly inputs = signal(0);
  private initializedDefault = false;

  private readonly control = createNotificationControl({
    onOpenChange: (next) => {
      if (this.open === undefined) this.ownOpen.set(next);
      this.openChange.emit(next);
    },
    onPress: () => this.press.emit(),
  });

  protected readonly isOpen = computed(() => {
    this.inputs();
    return this.open !== undefined ? this.open : this.ownOpen();
  });

  protected readonly hasPress = computed(() => {
    this.inputs();
    return this.press.observed;
  });

  protected readonly parts = computed(() => {
    this.inputs();
    return this.control.connect({
      open: this.isOpen(),
      durationMs: this.durationMs,
      hasPress: this.hasPress(),
      closeLabel: this.messages().close,
    });
  });

  protected readonly afterRender = () => {
    this.control.setElement(this.rootEl?.nativeElement ?? null);
    this.control.sync(this.isOpen(), this.durationMs);
  };

  protected slot(name: string) {
    return this.slots?.find((item) => item.mkSlot === name)?.template ?? null;
  }

  ngOnChanges(): void {
    if (!this.initializedDefault) {
      this.initializedDefault = true;
      this.ownOpen.set(this.defaultOpen);
    }
    this.inputs.update((version) => version + 1);
  }

  ngOnDestroy(): void {
    this.control.destroy();
  }
}
