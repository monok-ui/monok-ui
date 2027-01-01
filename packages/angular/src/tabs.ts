import { Component, computed, ContentChildren, EventEmitter, Input, Output, type QueryList } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { createTabsMachine, type TabItemSpec, type TabsActivationMode, type TabsEvent, type TabsOrientation, type TabsProps, type TabsSnapshot } from '@monok-ui/core';
import { createPartBinding, createTabsControl } from '@monok-ui/dom';
import { MkAfterRenderDirective, MkPartDirective, MkSlotDirective, type MkSlotContext } from './internal/directives.js';
import { MachineComponent } from '@monok-ui/adapters/angular';

export interface MkTabItem extends TabItemSpec {
  /** Text of the tab. */
  label: string;
  /** Panel text. For anything richer, use `<ng-template mkSlot="value-of-the-tab">`. */
  content?: string;
}

@Component({
  selector: 'mk-tabs',
  standalone: true,
  imports: [MkAfterRenderDirective, MkPartDirective, NgTemplateOutlet],
  template: `
    <ng-container [mkAfterRender]="afterRender" />
    <div [mkPart]="parts().list">
      @for (item of items; track item.value; let index = $index) {
        <button [mkPart]="triggers()[index]!">{{ item.label }}</button>
      }
    </div>
    @for (item of items; track item.value; let index = $index) {
      <div [mkPart]="panels()[index]!">
        @if (slot(item.value); as slot) {
          <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="context(item)" />
        } @else {
          {{ item.content }}
        }
      </div>
    }
  `,
})
export class MkTabsComponent
  extends MachineComponent<TabsSnapshot, TabsEvent, TabsProps>
{
  /** Selected tab. Use with `[(value)]`. */
  @Input() value?: string;
  /** Initially selected tab. Defaults to the first enabled one. */
  @Input() defaultValue?: string;
  /** Tabs in order. */
  @Input() items: MkTabItem[] = [];
  /** Accessible name for the row of tabs. */
  @Input() label?: string;
  /** Row or column of tabs. */
  @Input() orientation: TabsOrientation = 'horizontal';
  /** `manual` waits for Enter or Space instead of selecting on arrow keys. */
  @Input() activationMode: TabsActivationMode = 'automatic';
  /** Arrow keys wrap around at the ends. */
  @Input() loop = true;
  /** Fires with the value of the tab the user selected. */
  @Output() readonly valueChange = new EventEmitter<string>();

  @ContentChildren(MkSlotDirective) private slots?: QueryList<MkSlotDirective>;
  private readonly root = createPartBinding(this.host);
  private readonly control = createTabsControl({
    id: this.uid,
    send: this.send,
    getSnapshot: () => this.bridge.snapshot(),
  });

  protected readonly parts = computed(() =>
    this.control.connect(this.snapshot(), { label: this.label })
  );
  protected readonly triggers = computed(() =>
    this.items.map((item) => this.parts().getTriggerProps(item))
  );
  protected readonly panels = computed(() =>
    this.items.map((item) => this.parts().getPanelProps(item.value))
  );

  protected slot(name: string): MkSlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkSlot === name);
  }

  protected context(item: MkTabItem): MkSlotContext {
    return { item, close: () => {} };
  }

  protected override createMachine = createTabsMachine;

  protected override readProps(): TabsProps {
    return {
      value: this.value,
      defaultValue: this.defaultValue,
      items: this.items.map(({ value, disabled }) => ({ value, disabled })),
      orientation: this.orientation,
      activationMode: this.activationMode,
      loop: this.loop,
      onValueChange: (next) => this.valueChange.emit(next),
    };
  }

  protected override onRendered(): void {
    this.root.update(this.parts().root);
  }

  selectTab(value: string): void {
    this.send({ type: 'SELECT', value });
  }

  override ngOnDestroy(): void {
    this.root.destroy();
    super.ngOnDestroy();
  }
}
