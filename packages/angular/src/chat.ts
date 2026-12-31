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
  attachMessageListAutoScroll,
  connectMessage,
  connectMessageBar,
  connectMessageList,
  createPartBinding,
  syncMessageBarHeight,
  type MessageFrom,
} from '@monok-ui/dom';
import { MONOK_I18N } from './i18n.js';
import { MkAfterRenderDirective, MkPartDirective, MkSlotDirective } from './internal/directives.js';

export type { MessageFrom };

@Component({
  selector: 'mk-message-list',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective],
  host: { '[attr.aria-label]': 'null' },
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    <div #logEl [mkPart]="parts().root" style="block-size: 100%; max-block-size: 100%">
      <ng-content />
      @if (typing) {
        <div [mkPart]="parts().typing">
          <div [mkPart]="parts().typingBubble">
            <span [mkPart]="parts().typingDot"></span>
            <span [mkPart]="parts().typingDot"></span>
            <span [mkPart]="parts().typingDot"></span>
            <span [mkPart]="parts().typingText">{{ typingLabel() }}</span>
          </div>
        </div>
      }
    </div>
  `,
})
export class MkMessageListComponent implements OnChanges, AfterViewInit, OnDestroy {
  /** Shows an animated typing indicator bubble with a screen-reader label. */
  @Input({ transform: booleanAttribute }) typing = false;
  /** Accessible name for the conversation log. */
  @Input('aria-label') ariaLabel?: string;

  @ViewChild('logEl') private logRef?: ElementRef<HTMLElement>;

  private readonly i18n = inject(MONOK_I18N);
  private readonly inputs = signal(0);
  private controller: ReturnType<typeof attachMessageListAutoScroll> | null = null;
  private lastTyping = false;

  protected readonly typingLabel = computed(() => this.i18n().messages.typingIndicator);
  protected readonly parts = computed(() => {
    this.inputs();
    const { messages } = this.i18n();
    return connectMessageList({
      label: this.ariaLabel ?? messages.messagesLabel,
      typing: this.typing,
      typingLabel: messages.typingIndicator,
    });
  });

  protected readonly afterRender = () => {
    if (this.lastTyping !== this.typing) {
      this.lastTyping = this.typing;
      this.controller?.notifyChange();
    }
  };

  ngOnChanges(): void {
    this.inputs.update((v) => v + 1);
  }

  ngAfterViewInit(): void {
    if (this.logRef) {
      this.controller = attachMessageListAutoScroll(this.logRef.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.controller?.destroy();
    this.controller = null;
  }
}

/**
 * @slot avatar - Picture of the sender, in place of the text in `avatar`.
 */
@Component({
  selector: 'mk-message',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective, NgTemplateOutlet],
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    @if (avatarSlot(); as slot) {
      <div [mkPart]="parts().avatar">
        <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="{ item: null, close: noop }" />
      </div>
    } @else if (avatar) {
      <div [mkPart]="parts().avatar">{{ avatar }}</div>
    }
    <div [mkPart]="parts().body">
      @if (author) {
        <span [mkPart]="parts().author">{{ author }}</span>
      }
      <div [mkPart]="parts().bubble"><ng-content /></div>
      @if (time || status) {
        <div [mkPart]="parts().meta">
          @if (time) {
            <span [mkPart]="parts().time">{{ time }}</span>
          }
          @if (status) {
            <span [mkPart]="parts().status">{{ status }}</span>
          }
        </div>
      }
    </div>
  `,
})
export class MkMessageComponent implements OnChanges, OnDestroy {
  /** Sender side for alignment, color and grouping. */
  @Input({ required: true }) from: MessageFrom = 'other';
  /** Optional sender name shown above the first bubble in a group. */
  @Input() author?: string;
  /** Optional avatar text, or use `<ng-template mkSlot="avatar">`. */
  @Input() avatar?: string;
  /** Optional timestamp shown in the metadata line under the bubble. */
  @Input() time?: string;
  /** Optional delivery status shown under the bubble. */
  @Input() status?: string;

  @ContentChildren(MkSlotDirective) private slots?: QueryList<MkSlotDirective>;
  protected readonly noop = () => {};
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly binding = createPartBinding(this.host);
  private readonly inputs = signal(0);

  protected readonly parts = computed(() => {
    this.inputs();
    return connectMessage({ from: this.from, author: this.author });
  });

  protected readonly afterRender = () => {
    this.binding.update(this.parts().root);
  };

  protected avatarSlot(): MkSlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkSlot === 'avatar');
  }

  ngOnChanges(): void {
    this.inputs.update((v) => v + 1);
    this.binding.update(this.parts().root);
  }

  ngOnDestroy(): void {
    this.binding.destroy();
  }
}

@Component({
  selector: 'mk-streaming-text',
  standalone: true,
  template: `
    <span
      data-scope="streaming-text"
      [attr.aria-live]="streaming ? 'polite' : null"
      [attr.data-streaming]="streaming ? 'true' : null"
    >{{ text }}@if (streaming) {<span data-scope="streaming-cursor" aria-hidden="true"></span>}</span>
  `,
})
export class MkStreamingTextComponent {
  /** The text received so far. */
  @Input({ required: true }) text = '';
  /** Shows a cursor after the text and announces what is added. */
  @Input({ transform: booleanAttribute }) streaming = false;
}

/**
 * @slot leading - Control before the text field.
 * @slot trailing - Control after the text field.
 */
@Component({
  selector: 'mk-message-bar',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective, NgTemplateOutlet],
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    <div [mkPart]="parts().root">
      @if (slot('leading'); as leading) {
        <div [mkPart]="parts().leading">
          <ng-container [ngTemplateOutlet]="leading.template" [ngTemplateOutletContext]="{ item: null, close: noop }" />
        </div>
      }
      <div [mkPart]="parts().field">
        <textarea #textareaEl [mkPart]="parts().input"></textarea>
        <button [mkPart]="parts().send">
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="2.1"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M8 12.5v-9m-4 4 4-4 4 4" />
          </svg>
        </button>
      </div>
      @if (slot('trailing'); as trailing) {
        <div [mkPart]="parts().trailing">
          <ng-container [ngTemplateOutlet]="trailing.template" [ngTemplateOutletContext]="{ item: null, close: noop }" />
        </div>
      }
    </div>
  `,
})
export class MkMessageBarComponent implements OnChanges, AfterViewInit {
  /** Controlled draft text. */
  @Input() value?: string;
  /** Initial draft text when uncontrolled. */
  @Input() defaultValue = '';
  /** Placeholder and accessible label for the text input. */
  @Input() placeholder?: string;
  /** Accessible label for the round send button. */
  @Input() sendLabel?: string;
  /** Disables typing and sending. */
  @Input({ transform: booleanAttribute }) disabled = false;
  /** Fires with the draft each time the user changes it, but not when sending empties the field. */
  @Output() readonly valueChange = new EventEmitter<string>();
  /**
   * Fires with the draft when the user presses the send button or Enter. On touch screens, Enter adds a line.
   * With `value` bound, the field keeps its text until you empty `value`.
   */
  @Output() readonly send = new EventEmitter<string>();

  @ViewChild('textareaEl') private textareaRef?: ElementRef<HTMLTextAreaElement>;
  @ContentChildren(MkSlotDirective) private slots?: QueryList<MkSlotDirective>;

  protected readonly noop = () => {};
  private readonly i18n = inject(MONOK_I18N);
  private readonly inputs = signal(0);
  private readonly innerValue = signal('');
  private initializedDefault = false;
  private composing = false;

  protected readonly currentValue = computed(() => {
    this.inputs();
    return this.value !== undefined ? this.value : this.innerValue();
  });

  protected readonly parts = computed(() => {
    this.inputs();
    const { messages } = this.i18n();
    return connectMessageBar({
      value: this.currentValue(),
      placeholder: this.placeholder ?? messages.messagePlaceholder,
      sendLabel: this.sendLabel ?? messages.send,
      disabled: this.disabled,
      isComposing: () => this.composing,
      onCompositionChange: (flag) => {
        this.composing = flag;
      },
      onInput: (next) => {
        if (this.value === undefined) this.innerValue.set(next);
        this.valueChange.emit(next);
      },
      onSend: (liveValue) => this.handleSend(liveValue),
    });
  });

  protected readonly afterRender = () => {
    if (this.textareaRef) syncMessageBarHeight(this.textareaRef.nativeElement);
  };

  protected slot(name: string): MkSlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkSlot === name);
  }

  ngOnChanges(): void {
    if (!this.initializedDefault) {
      this.initializedDefault = true;
      this.innerValue.set(this.defaultValue);
    }
    this.inputs.update((v) => v + 1);
  }

  ngAfterViewInit(): void {
    if (this.textareaRef) syncMessageBarHeight(this.textareaRef.nativeElement);
  }

  private handleSend(liveValue?: string): void {
    const text = liveValue ?? this.currentValue();
    if (this.disabled || text.trim().length === 0) return;
    this.send.emit(text);
    const el = this.textareaRef?.nativeElement;
    if (this.value === undefined) {
      this.innerValue.set('');
      if (el) {
        el.value = '';
        syncMessageBarHeight(el);
        el.focus();
      }
    } else if (el) {
      el.focus();
      queueMicrotask(() => {
        if (this.value !== undefined && el.value !== this.value && !this.composing) {
          el.value = this.value;
          syncMessageBarHeight(el);
        }
      });
    }
  }
}
