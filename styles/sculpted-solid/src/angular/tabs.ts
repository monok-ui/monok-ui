import { injectTheme } from './theme.js';
import { Component, computed, ContentChildren, EventEmitter, Input, Output, type QueryList, inject } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { createTabsMachine, type TabItemSpec, type TabsActivationMode, type TabsEvent, type TabsOrientation, type TabsProps, type TabsSnapshot } from '@monok-ui/core';
import { createTabsControl } from '@monok-ui/dom';
import { createPartBinding } from './directives.js';
import { AfterRenderDirective, PartDirective, SlotDirective, type MkSlotContext } from './directives.js';
import { MachineComponent } from '@monok-ui/adapters/angular';

export interface TabItem extends TabItemSpec {
  /** Text of the tab. */
  label: string;
  /** Panel text. For anything richer, use `<ng-template mkSolidSlot="value-of-the-tab">`. */
  content?: string;
}

@Component({
  selector: 'mk-solid-tabs',
  standalone: true,
  imports: [AfterRenderDirective, PartDirective, NgTemplateOutlet],
  template: `
    <ng-container [mkSolidAfterRender]="afterRender" />
    <div [mkSolidPart]="parts().list">
      @for (item of items; track item.value; let index = $index) {
        <button [mkSolidPart]="triggers()[index]!">{{ item.label }}</button>
      }
    </div>
    @for (item of items; track item.value; let index = $index) {
      <div [mkSolidPart]="panels()[index]!">
        @if (slot(item.value); as slot) {
          <ng-container [ngTemplateOutlet]="slot.template" [ngTemplateOutletContext]="context(item)" />
        } @else {
          {{ item.content }}
        }
      </div>
    }
  `,
})
export class Tabs
  extends MachineComponent<TabsSnapshot, TabsEvent, TabsProps>
{
  protected readonly __mkTheme = injectTheme();
  /** Selected tab. Use with `[(value)]`. */
  @Input() value?: string;
  /** Initially selected tab. Defaults to the first enabled one. */
  @Input() defaultValue?: string;
  /** Tabs in order. */
  @Input() items: TabItem[] = [];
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

  @ContentChildren(SlotDirective) private slots?: QueryList<SlotDirective>;
  private readonly root = createPartBinding(this.host, this.__mkTheme);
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

  protected slot(name: string): SlotDirective | undefined {
    return this.slots?.find((slot) => slot.mkSolidSlot === name);
  }

  protected context(item: TabItem): MkSlotContext {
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
