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
import { attachMessageListAutoScroll, connectMessage, connectMessageBar, connectMessageList, syncMessageBarHeight, type MessageFrom } from '@monok-ui/dom';
import { createPartBinding, Icon } from './directives.js';
import { MONOK_I18N, injectTheme } from './theme.js';
import { AfterRenderDirective, PartDirective, SlotDirective } from './directives.js';

export type { MessageFrom };

@Component({
  selector: 'mk-solid-message-list',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective],
  host: { '[attr.aria-label]': 'null' },
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    <div #logEl [mkSolidPart]="parts().root" style="block-size: 100%; max-block-size: 100%">
      <ng-content />
      @if (typing) {
        <div [mkSolidPart]="parts().typing">
          <div [mkSolidPart]="parts().typingBubble">
            <span [mkSolidPart]="parts().typingDot"></span>
            <span [mkSolidPart]="parts().typingDot"></span>
            <span [mkSolidPart]="parts().typingDot"></span>
            <span [mkSolidPart]="parts().typingText">{{ typingLabel() }}</span>
          </div>
        </div>
      }
    </div>
  `,
})
export class MessageList implements OnChanges, AfterViewInit, OnDestroy {
  protected readonly __mkTheme = injectTheme();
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
  selector: 'mk-solid-message',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective, NgTemplateOutlet],
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    @if (avatarSlot(); as slot) {
      <div [mkSolidPart]="parts().avatar">
        <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="{ item: null, close: noop }" />
      </div>
    } @else if (avatar) {
      <div [mkSolidPart]="parts().avatar">{{ avatar }}</div>
    }
    <div [mkSolidPart]="parts().body">
      @if (author) {
        <span [mkSolidPart]="parts().author">{{ author }}</span>
      }
      <div [mkSolidPart]="parts().bubble"><ng-content /></div>
      @if (time || status) {
        <div [mkSolidPart]="parts().meta">
          @if (time) {
            <span [mkSolidPart]="parts().time">{{ time }}</span>
          }
          @if (status) {
            <span [mkSolidPart]="parts().status">{{ status }}</span>
          }
        </div>
      }
    </div>
  `,
})
export class Message implements OnChanges, OnDestroy {
  protected readonly __mkTheme = injectTheme();
  /** Sender side for alignment, color and grouping. */
  @Input({ required: true }) from: MessageFrom = 'other';
  /** Optional sender name shown above the first bubble in a group. */
  @Input() author?: string;
  /** Optional avatar text, or use `<ng-template mkSolidSlot="avatar">`. */
  @Input() avatar?: string;
  /** Optional timestamp shown in the metadata line under the bubble. */
  @Input() time?: string;
  /** Optional delivery status shown under the bubble. */
  @Input() status?: string;

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  protected readonly noop = () => {};
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly binding = createPartBinding(this.host, this.__mkTheme);
  private readonly inputs = signal(0);

  protected readonly parts = computed(() => {
    this.inputs();
    return connectMessage({ from: this.from, author: this.author });
  });

  protected readonly afterRender = () => {
    this.binding.update(this.parts().root);
  };

  protected avatarSlot(): SlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkSolidSlot === 'avatar');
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
  selector: 'mk-solid-streaming-text',
  standalone: true,
  template: `
    <span
      data-scope="streaming-text"
      [attr.aria-live]="streaming ? 'polite' : null"
      [attr.data-streaming]="streaming ? 'true' : null"
    >{{ text }}@if (streaming) {<span data-scope="streaming-cursor" aria-hidden="true"></span>}</span>
  `,
})
export class StreamingText {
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
  selector: 'mk-solid-message-bar',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective, NgTemplateOutlet, Icon],
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    <div [mkSolidPart]="parts().root">
      @if (slot('leading'); as leading) {
        <div [mkSolidPart]="parts().leading">
          <ng-container [ngTemplateOutlet]="leading.template" [ngTemplateOutletContext]="{ item: null, close: noop }" />
        </div>
      }
      <div [mkSolidPart]="parts().field">
        <textarea #textareaEl [mkSolidPart]="parts().input"></textarea>
        <button [mkSolidPart]="parts().send">
          <mk-solid-icon name="send" />
        </button>
      </div>
      @if (slot('trailing'); as trailing) {
        <div [mkSolidPart]="parts().trailing">
          <ng-container [ngTemplateOutlet]="trailing.template" [ngTemplateOutletContext]="{ item: null, close: noop }" />
        </div>
      }
    </div>
  `,
})
export class MessageBar implements OnChanges, AfterViewInit {
  protected readonly __mkTheme = injectTheme();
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
  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;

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

  protected slot(name: string): SlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkSolidSlot === name);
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
