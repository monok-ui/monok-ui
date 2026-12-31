import { Directive, ElementRef, inject, Input, signal, type OnChanges, type OnDestroy, type OnInit } from '@angular/core';
import type { Machine } from '@monok-ui/core';
import { createPartBinding, onFormReset, type DomPartProps, type FieldView } from '@monok-ui/dom';
import { createMachineSignal, type MachineSignalBridge } from '../machine-signal.js';

let sequence = 0;

/** Connects a machine to Angular's inputs and lifecycle. */
@Directive()
export abstract class MachineComponent<TSnapshot, TEvent, TProps>
  implements OnInit, OnChanges, OnDestroy
{
  protected readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  protected readonly uid = `mk-${(sequence += 1)}`;
  /** Changes whenever an input does, so computed parts pick up plain `@Input()` fields. */
  protected readonly inputs = signal(0);
  private current: MachineSignalBridge<TSnapshot, TEvent, TProps> | null = null;

  protected abstract createMachine(props: TProps): Machine<TSnapshot, TEvent, TProps>;
  protected abstract readProps(): TProps;

  /** Created on first use, after Angular has set the inputs. */
  get bridge(): MachineSignalBridge<TSnapshot, TEvent, TProps> {
    this.current ??= createMachineSignal(this.createMachine(this.readProps()));
    return this.current;
  }

  protected snapshot(): TSnapshot {
    this.inputs();
    return this.bridge.snapshot();
  }

  protected readonly send = (event: TEvent): void => this.bridge.send(event);

  /** Bound to `mkAfterRender` in the template of components that work on the finished DOM. */
  protected readonly afterRender = (): void => this.onRendered();

  protected onRendered(): void {}

  protected refresh(): void {
    this.inputs.update((version) => version + 1);
    this.current?.replaceProps(this.readProps());
  }

  ngOnInit(): void {
    void this.bridge;
  }

  ngOnChanges(): void {
    this.refresh();
  }

  ngOnDestroy(): void {
    this.current?.destroy();
  }
}

/** Shared by fields: id, naming, messages, and Angular forms support. */
@Directive({
  host: {
    '[attr.id]': 'null',
    '[attr.name]': 'null',
    '[attr.aria-label]': 'null',
    '[attr.aria-labelledby]': 'null',
    '[attr.aria-describedby]': 'null',
  },
})
export abstract class FieldComponent<TSnapshot, TEvent, TProps, TValue> extends MachineComponent<
  TSnapshot,
  TEvent,
  TProps
> {
  /** Id of the control itself, not of the element around it. Generated when left out. */
  @Input() id?: string;
  /** Field name for form submission. */
  @Input() name?: string;
  /** Visible label. Without it, pass `aria-label`. */
  @Input() label?: string;
  /** Help text. */
  @Input() description?: string;
  /** Name for screen readers when there is no visible label. */
  @Input('aria-label') ariaLabel?: string;
  /** Id of an element that names the field, in place of `label`. `mk-search-field` ignores it. */
  @Input('aria-labelledby') ariaLabelledBy?: string;
  /**
   * Id of an element with more about the field, read along with the help and error text. `mk-search-field`
   * ignores it.
   */
  @Input('aria-describedby') ariaDescribedBy?: string;

  protected onModelChange: (value: TValue) => void = () => {};
  protected onTouched: () => void = () => {};
  private readonly rootBinding = createPartBinding(this.host);
  private stopReset = () => {};

  protected get controlId(): string {
    return this.id ?? this.uid;
  }

  protected applyRoot(part: DomPartProps): void {
    this.rootBinding.update(part);
  }

  protected watchReset(callback: () => void): void {
    this.stopReset = onFormReset(this.host, callback);
  }

  protected fieldView(): FieldView {
    return {
      hasLabel: Boolean(this.label),
      hasDescription: Boolean(this.description),
      ariaLabel: this.ariaLabel,
      ariaLabelledBy: this.ariaLabelledBy,
      ariaDescribedBy: this.ariaDescribedBy,
    };
  }

  registerOnChange(fn: (value: TValue) => void): void {
    this.onModelChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  override ngOnDestroy(): void {
    this.stopReset();
    this.rootBinding.destroy();
    super.ngOnDestroy();
  }
}
