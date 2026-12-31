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
  type AfterViewInit,
  type OnChanges,
  type OnDestroy,
} from '@angular/core';
import type { SeparatorOrientation } from '@monok-ui/core';
import {
  connectAlert,
  connectAvatar,
  connectBadge,
  connectCard,
  connectEmptyState,
  connectProgress,
  connectSeparator,
  connectSkeleton,
  connectSpinner,
  createPartBinding,
  syncAvatarImageStatus,
  type AlertTone,
  type AvatarImageStatus,
  type AvatarSize,
  type BadgeTone,
  type CardElevation,
  type HeadingLevel,
  type SkeletonShape,
  type SpinnerSize,
} from '@monok-ui/dom';
import { injectMessages } from './i18n.js';
import { MkAfterRenderDirective, MkIconComponent, MkPartDirective, MkSlotDirective, type MkIconName } from './internal/directives.js';

export type { AlertTone, AvatarSize, BadgeTone, CardElevation, HeadingLevel, SkeletonShape, SpinnerSize };

let displaySequence = 0;

function hasText(value: string | undefined): boolean {
  return value !== undefined && value !== '';
}

function toSize(value: string | number | undefined): string | null {
  if (value === undefined || value === null || value === '') return null;
  return typeof value === 'number' ? `${value}px` : value;
}

@Component({
  selector: 'mk-badge',
  standalone: true,
  imports: [MkAfterRenderDirective],
  template: `<ng-container [mkAfterRender]="afterRender" /><ng-content />`,
})
export class MkBadgeComponent implements OnDestroy {
  /** Color tone that communicates the status. */
  @Input() tone: BadgeTone = 'neutral';

  private readonly binding = createPartBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
  protected readonly afterRender = () => this.binding.update(connectBadge({ tone: this.tone }).root);

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

/**
 * @slot actions - Controls at the end of the header row.
 * @slot footer - Content at the bottom of the card.
 */
@Component({
  selector: 'mk-card',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective, NgTemplateOutlet],
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    @if (hasHeader()) {
      <div [mkPart]="parts().header">
        @if (title || description) {
          <div [mkPart]="parts().heading">
            @if (title) {
              @switch (headingLevel) {
                @case (1) { <h1 [mkPart]="parts().title">{{ title }}</h1> }
                @case (2) { <h2 [mkPart]="parts().title">{{ title }}</h2> }
                @case (4) { <h4 [mkPart]="parts().title">{{ title }}</h4> }
                @case (5) { <h5 [mkPart]="parts().title">{{ title }}</h5> }
                @case (6) { <h6 [mkPart]="parts().title">{{ title }}</h6> }
                @default { <h3 [mkPart]="parts().title">{{ title }}</h3> }
              }
            }
            @if (description) {
              <p [mkPart]="parts().description">{{ description }}</p>
            }
          </div>
        }
        @if (slot('actions'); as actionsTpl) {
          <div [mkPart]="parts().actions"><ng-container [ngTemplateOutlet]="actionsTpl" /></div>
        }
      </div>
    }
    <div [mkPart]="parts().body"><ng-content /></div>
    @if (slot('footer'); as footerTpl) {
      <div [mkPart]="parts().footer"><ng-container [ngTemplateOutlet]="footerTpl" /></div>
    }
  `,
})
export class MkCardComponent implements OnDestroy {
  /** Heading text shown at the top of the card. */
  @Input() title?: string;
  /** Short supporting text shown under the title. */
  @Input() description?: string;
  /** Heading level used for the title element. */
  @Input({ transform: numberAttribute }) headingLevel: HeadingLevel = 3;
  /** Surface depth of the card. */
  @Input() elevation: CardElevation = 'default';

  @ContentChildren(MkSlotDirective) private slots?: QueryList<MkSlotDirective>;

  private readonly binding = createPartBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
  protected readonly parts = () => connectCard({ elevation: this.elevation });
  protected readonly afterRender = () => this.binding.update(this.parts().root);

  protected slot(name: string) {
    return this.slots?.find((item) => item.mkSlot === name)?.template ?? null;
  }

  protected hasHeader(): boolean {
    return hasText(this.title) || hasText(this.description) || Boolean(this.slot('actions'));
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

@Component({
  selector: 'mk-avatar',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective],
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    @if (parts().showImage) {
      <img #img [mkPart]="parts().image" />
    }
    @if (parts().showFallback) {
      <span [mkPart]="parts().fallback">{{ parts().initials }}</span>
    }
  `,
})
export class MkAvatarComponent implements AfterViewInit, OnChanges, OnDestroy {
  /** Full name used for the accessible label and fallback initials. */
  @Input({ required: true }) name = '';
  /** URL of the portrait image to display. */
  @Input() src?: string;
  /** Size preset for the circular frame. */
  @Input() size: AvatarSize = 'md';

  @ViewChild('img') private imgRef?: ElementRef<HTMLImageElement>;

  private readonly status = signal<AvatarImageStatus>('idle');
  private readonly inputs = signal(0);
  private trackedSrc?: string;
  private readonly binding = createPartBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);

  protected readonly parts = computed(() => {
    this.inputs();
    return connectAvatar({
      name: this.name,
      src: this.src,
      status: this.status(),
      size: this.size,
      onStatusChange: (next) => this.status.set(next),
    });
  });

  protected readonly afterRender = () => this.binding.update(this.parts().root);

  private hasSrc(): boolean {
    return Boolean(this.src && this.src.trim().length > 0);
  }

  ngOnChanges(): void {
    if (this.trackedSrc !== this.src) {
      this.trackedSrc = this.src;
      this.status.set(this.hasSrc() ? 'loading' : 'idle');
    }
    this.inputs.update((version) => version + 1);
  }

  ngAfterViewInit(): void {
    if (this.hasSrc()) {
      syncAvatarImageStatus(this.imgRef?.nativeElement ?? null, (next) => this.status.set(next));
    }
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

/**
 * @slot action - Control beside the message, such as a button.
 */
@Component({
  selector: 'mk-alert',
  standalone: true,
  imports: [MkIconComponent, MkPartDirective, NgTemplateOutlet],
  host: { '[style.display]': "visible() ? 'contents' : 'none'" },
  template: `
    @if (visible()) {
      <div [mkPart]="parts().root">
        <span [mkPart]="parts().icon"><mk-icon [name]="iconName()" /></span>
        <div [mkPart]="parts().content">
          @if (title) {
            <div [mkPart]="parts().title">{{ title }}</div>
          }
          <div [mkPart]="parts().description"><ng-content /></div>
        </div>
        @if (slot('action'); as actionTpl) {
          <div [mkPart]="parts().action"><ng-container [ngTemplateOutlet]="actionTpl" /></div>
        }
        @if (closable) {
          <button [mkPart]="parts().closeButton"><mk-icon name="close" /></button>
        }
      </div>
    }
  `,
})
export class MkAlertComponent implements OnChanges {
  /** Severity tone that selects the icon, stripe color, and ARIA role. */
  @Input() tone: AlertTone = 'info';
  /** Short headline for the message. */
  @Input() title?: string;
  /** Shows a close button when true. */
  @Input({ transform: booleanAttribute }) closable = false;
  /** Accessible name for the close button. Defaults to the built-in close label. */
  @Input() closeLabel?: string;
  /** Controlled open state. Leave unset to dismiss locally. */
  @Input() open?: boolean;
  /** Fires when the user clicks the close button. */
  @Output() readonly close = new EventEmitter<void>();

  @ContentChildren(MkSlotDirective) private slots?: QueryList<MkSlotDirective>;

  private readonly messages = injectMessages();
  private readonly dismissed = signal(false);
  private readonly inputs = signal(0);

  protected readonly visible = computed(() => {
    this.inputs();
    return this.open !== undefined ? this.open : !this.dismissed();
  });

  protected readonly iconName = computed<MkIconName>(() => {
    this.inputs();
    return this.tone;
  });

  protected readonly parts = computed(() => {
    this.inputs();
    return connectAlert({
      tone: this.tone,
      closeLabel: this.closeLabel ?? this.messages().close,
      onClose: () => {
        if (this.open === undefined) this.dismissed.set(true);
        this.close.emit();
      },
    });
  });

  protected slot(name: string) {
    return this.slots?.find((item) => item.mkSlot === name)?.template ?? null;
  }

  ngOnChanges(): void {
    this.inputs.update((version) => version + 1);
  }
}

@Component({
  selector: 'mk-progress',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective],
  host: {
    '[attr.id]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    @if (label || shownValue()) {
      <div [mkPart]="parts().header">
        @if (label) {
          <span [mkPart]="parts().label">{{ label }}</span>
        }
        @if (shownValue(); as text) {
          <span [mkPart]="parts().value">{{ text }}</span>
        }
      </div>
    }
    <div [mkPart]="parts().track">
      <div
        [mkPart]="parts().indicator"
        [style.inline-size]="parts().indeterminate ? null : (parts().percent ?? 0) + '%'"
      ></div>
    </div>
  `,
})
export class MkProgressComponent implements OnChanges, OnDestroy {
  /** Start of the id of the label, which becomes `<id>-label`. No element gets the id itself. */
  @Input() id?: string;
  /** Current value. Leave unset or null for an indeterminate bar. */
  @Input() value?: number | null;
  /** Lowest value in the range. */
  @Input({ transform: numberAttribute }) min = 0;
  /** Highest value in the range. */
  @Input({ transform: numberAttribute }) max = 100;
  /** Visible label linked to the progress bar. */
  @Input() label?: string;
  /** Text shown next to the label and read instead of the bare number. */
  @Input() valueText?: string;
  /** Name for screen readers when there is no visible label. */
  @Input('aria-label') ariaLabel?: string;
  /** Id of an element that names the bar, in place of `label`. */
  @Input('aria-labelledby') ariaLabelledBy?: string;
  /** Id of an element with more about the progress, read along with the bar. */
  @Input('aria-describedby') ariaDescribedBy?: string;

  private readonly uid = `mk-progress-${(displaySequence += 1)}`;
  private readonly inputs = signal(0);
  private readonly binding = createPartBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);

  protected readonly parts = computed(() => {
    this.inputs();
    return connectProgress({
      id: this.id ?? this.uid,
      value: this.value,
      min: this.min,
      max: this.max,
      hasLabel: hasText(this.label),
      valueText: this.valueText,
      ariaLabel: this.ariaLabel,
      ariaLabelledBy: this.ariaLabelledBy,
      ariaDescribedBy: this.ariaDescribedBy,
    });
  });

  protected readonly shownValue = computed(() => {
    const parts = this.parts();
    return parts.indeterminate ? undefined : this.valueText;
  });

  protected readonly afterRender = () => this.binding.update(this.parts().root);

  ngOnChanges(): void {
    this.inputs.update((version) => version + 1);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

@Component({
  selector: 'mk-spinner',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective],
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    <span [mkPart]="parts().ring"></span>
    <span [mkPart]="parts().label">{{ resolvedLabel() }}</span>
  `,
})
export class MkSpinnerComponent implements OnChanges, OnDestroy {
  /** Accessible label announcing what is loading. Defaults to the built-in loading message. */
  @Input() label?: string;
  /** Diameter preset for the spinner ring. */
  @Input() size: SpinnerSize = 'md';

  private readonly messages = injectMessages();
  private readonly inputs = signal(0);
  private readonly binding = createPartBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);

  protected readonly resolvedLabel = computed(() => {
    this.inputs();
    return this.label ?? this.messages().loading;
  });

  protected readonly parts = computed(() => connectSpinner({ label: this.resolvedLabel(), size: this.size }));
  protected readonly afterRender = () => this.binding.update(this.parts().root);

  ngOnChanges(): void {
    this.inputs.update((version) => version + 1);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

@Component({
  selector: 'mk-skeleton',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective],
  host: {
    '[style.inline-size]': 'widthStyle',
    '[style.block-size]': 'heightStyle',
  },
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    @if (parts().lineCount > 1) {
      @for (line of lineItems(); track line) {
        <span [mkPart]="parts().line"></span>
      }
    }
  `,
})
export class MkSkeletonComponent implements OnChanges, OnDestroy {
  /** Placeholder geometry: text lines, a circle, or a rectangle. */
  @Input() shape: SkeletonShape = 'rect';
  /** Number of bars rendered when `shape` is `text`. */
  @Input({ transform: numberAttribute }) lines = 1;
  /** Custom width for the placeholder. */
  @Input() width?: number | string;
  /** Custom height for the placeholder. */
  @Input() height?: number | string;

  private readonly inputs = signal(0);
  private readonly binding = createPartBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);

  protected get widthStyle(): string | null {
    return toSize(this.width);
  }

  protected get heightStyle(): string | null {
    return toSize(this.height);
  }

  protected readonly parts = computed(() => {
    this.inputs();
    return connectSkeleton({ shape: this.shape, lines: this.lines });
  });

  protected readonly lineItems = computed(() =>
    Array.from({ length: this.parts().lineCount }, (_, index) => index)
  );

  protected readonly afterRender = () => this.binding.update(this.parts().root);

  ngOnChanges(): void {
    this.inputs.update((version) => version + 1);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

/**
 * @slot icon - Decorative icon above the title.
 * @slot action - Main action below the text, such as a button to create or reset.
 */
@Component({
  selector: 'mk-empty-state',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective, NgTemplateOutlet],
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    @if (slot('icon'); as iconTpl) {
      <div [mkPart]="parts().icon"><ng-container [ngTemplateOutlet]="iconTpl" /></div>
    }
    @switch (headingLevel) {
      @case (1) { <h1 [mkPart]="parts().title">{{ title }}</h1> }
      @case (2) { <h2 [mkPart]="parts().title">{{ title }}</h2> }
      @case (4) { <h4 [mkPart]="parts().title">{{ title }}</h4> }
      @case (5) { <h5 [mkPart]="parts().title">{{ title }}</h5> }
      @case (6) { <h6 [mkPart]="parts().title">{{ title }}</h6> }
      @default { <h3 [mkPart]="parts().title">{{ title }}</h3> }
    }
    @if (description) {
      <p [mkPart]="parts().description">{{ description }}</p>
    }
    @if (slot('action'); as actionTpl) {
      <div [mkPart]="parts().action"><ng-container [ngTemplateOutlet]="actionTpl" /></div>
    }
  `,
})
export class MkEmptyStateComponent implements OnDestroy {
  /** Main heading explaining that there is nothing to show. */
  @Input({ required: true }) title = '';
  /** Short helper text below the title. */
  @Input() description?: string;
  /** Heading level used for the title element. */
  @Input({ transform: numberAttribute }) headingLevel: HeadingLevel = 3;

  @ContentChildren(MkSlotDirective) private slots?: QueryList<MkSlotDirective>;

  private readonly binding = createPartBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);
  protected readonly parts = () => connectEmptyState();
  protected readonly afterRender = () => this.binding.update(this.parts().root);

  protected slot(name: string) {
    return this.slots?.find((item) => item.mkSlot === name)?.template ?? null;
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

export interface MkDescriptionsItem {
  label: string;
  value: string;
}

@Component({
  selector: 'mk-descriptions',
  standalone: true,
  host: { style: 'display: block' },
  template: `
    <dl
      data-scope="descriptions"
      data-part="root"
      style="display: grid; gap: 12px 18px; margin: 0"
      [style.grid-template-columns]="gridColumns"
    >
      @for (item of items; track $index) {
        <div style="display: flex; flex-direction: column; gap: 2px">
          <dt style="font-size: 11.5px; opacity: 0.62">{{ item.label }}</dt>
          <dd style="margin: 0; font-size: 13.5px; font-weight: 600">{{ item.value }}</dd>
        </div>
      }
    </dl>
  `,
})
export class MkDescriptionsComponent {
  /** Names with their values, in reading order. */
  @Input({ required: true }) items: MkDescriptionsItem[] = [];
  /** How many pairs stand side by side. */
  @Input({ transform: numberAttribute }) columns = 2;

  protected get gridColumns(): string {
    return `repeat(${Math.max(1, this.columns)}, minmax(0, 1fr))`;
  }
}

@Component({
  selector: 'mk-separator',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective],
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    <span [mkPart]="parts().line"></span>
    @if (label) {
      <span [mkPart]="parts().label">{{ label }}</span>
      <span [mkPart]="parts().line"></span>
    }
  `,
})
export class MkSeparatorComponent implements OnChanges, OnDestroy {
  /** Direction of the dividing line. */
  @Input() orientation: SeparatorOrientation = 'horizontal';
  /** Hides the line from screen readers when true. Set false to expose `role="separator"`. */
  @Input({ transform: booleanAttribute }) decorative = true;
  /** Optional text centered between the line segments. */
  @Input() label?: string;

  private readonly inputs = signal(0);
  private readonly binding = createPartBinding(inject<ElementRef<HTMLElement>>(ElementRef).nativeElement);

  protected readonly parts = computed(() => {
    this.inputs();
    return connectSeparator({
      orientation: this.orientation,
      decorative: this.decorative,
      hasLabel: hasText(this.label),
    });
  });

  protected readonly afterRender = () => this.binding.update(this.parts().root);

  ngOnChanges(): void {
    this.inputs.update((version) => version + 1);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}
