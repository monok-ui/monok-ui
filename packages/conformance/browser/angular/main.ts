import '@angular/compiler';
import { Component, provideExperimentalZonelessChangeDetection, signal, type Type } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { bootstrapApplication } from '@angular/platform-browser';
import '@monok-ui/angular/styles.css';
import '@monok-ui/design-liquid-glass/core.css';
import { enableGlassMotion } from '@monok-ui/design-liquid-glass/motion';
import {
  MkAccordionComponent,
  MkActionSheetComponent,
  MkAlertComponent,
  MkAlertDialogComponent,
  MkAvatarComponent,
  MkBackButtonComponent,
  MkBadgeComponent,
  MkBreadcrumbComponent,
  MkButtonComponent,
  MkCardComponent,
  MkCheckboxComponent,
  MkChipComponent,
  MkColorWellComponent,
  MkComboboxComponent,
  MkCommandPaletteComponent,
  MkContextMenuComponent,
  MkDatePickerComponent,
  MkDialogComponent,
  MkDropdownMenuComponent,
  MkEditMenuComponent,
  MkEmptyStateComponent,
  MkFabComponent,
  MkFileUploadComponent,
  MkHoverCardComponent,
  MkInputComponent,
  MkListComponent,
  MkListIndexComponent,
  MkListItemComponent,
  MkMessageBarComponent,
  MkMessageComponent,
  MkMessageListComponent,
  MkNavigationBarComponent,
  MkNotificationComponent,
  MkNumberInputComponent,
  MkPageControlComponent,
  MkPaginationComponent,
  MkPinInputComponent,
  MkPopoverComponent,
  MkProgressComponent,
  MkPullToRefreshComponent,
  MkRadioGroupComponent,
  MkReorderListComponent,
  MkScrollEdgeComponent,
  MkSearchFieldComponent,
  MkSelectComponent,
  MkSeparatorComponent,
  MkSheetComponent,
  MkSidebarComponent,
  MkSkeletonComponent,
  MkSliderComponent,
  MkSlotDirective,
  MkSpinnerComponent,
  MkStepperComponent,
  MkSwipeActionsComponent,
  MkSwitchComponent,
  MkTabBarComponent,
  MkPartDirective,
  MkTableComponent,
  MkTabsComponent,
  MkTextareaComponent,
  MkTipComponent,
  MkToasterComponent,
  MkToggleGroupComponent,
  MkToolbarComponent,
  MkTooltipDirective,
  MkTriggerDirective,
  MkWheelDatePickerComponent,
  MkWheelPickerComponent,
  MonokProviderDirective,
  toast,
  type ActionSheetItemRef,
  type MkEditMenuItem,
  type MkFabItem,
  type MkListIndexItem,
  type MkMenuEntry,
  type MkTipAction,
  type MkSidebarGroup,
  type MkTabBarItem,
  type MkTableColumn,
  type MkToolbarEntry,
  type SortState,
  type SwipeActionRef,
  type SwipeActionsOpen,
} from '@monok-ui/angular';

const FRUIT = ['Apple', 'Apricot', 'Banana', 'Cherry', 'Durian'].map((label) => ({
  value: label.toLowerCase(),
  label,
  disabled: label === 'Cherry',
}));

const STYLES = [
  { value: 'bold', label: 'Bold' },
  { value: 'italic', label: 'Italic' },
  { value: 'strike', label: 'Strike', disabled: true },
];

const PLANS = [
  { value: 'free', label: 'Free' },
  { value: 'team', label: 'Team', description: 'Up to ten people' },
  { value: 'big', label: 'Company', disabled: true },
];

const COMMANDS = [
  { id: 'new', label: 'New file', group: 'Files', shortcut: 'N' },
  { id: 'open', label: 'Open file', group: 'Files' },
  { id: 'lock', label: 'Lock file', group: 'Files', disabled: true },
  { id: 'dark', label: 'Dark theme', group: 'View', keywords: ['night'] },
  { id: 'zoom', label: 'Zoom to file', group: 'View' },
  ...Array.from({ length: 12 }, (_, index) => ({ id: `recent-${index}`, label: `Recent ${index + 1}`, group: 'Recent' })),
];

const FILE_MENU: MkMenuEntry[] = [
  { id: 'rename', label: 'Rename' },
  { id: 'share', label: 'Share', disabled: true },
  { type: 'separator' },
  { id: 'remove', label: 'Remove', destructive: true },
];

const SUBMENU_ITEMS: MkMenuEntry[] = [
  { id: 'rename', label: 'Rename' },
  {
    type: 'submenu',
    id: 'share',
    label: 'Share',
    items: [
      { id: 'copy-link', label: 'Copy link' },
      { id: 'email', label: 'Email' },
      {
        type: 'submenu',
        id: 'export',
        label: 'Export',
        items: [
          { id: 'pdf', label: 'PDF' },
          { id: 'csv', label: 'CSV' },
        ],
      },
    ],
  },
  { type: 'submenu', id: 'restricted', label: 'Restricted', disabled: true, items: [{ id: 'nope', label: 'Nope' }] },
  { type: 'separator' },
  { id: 'archive-all', label: 'Archive' },
];

class Scene {
  readonly fruit = FRUIT;
  readonly entries = signal<string[]>([]);
  add(entry: string): void {
    this.entries.update((all) => [...all, entry]);
  }
  submit(event: Event): void {
    event.preventDefault();
    const data = new FormData(event.currentTarget as HTMLFormElement);
    this.add(new URLSearchParams(data as never).toString());
  }
}

const LOG = `<output data-testid="log">{{ entries().join('|') }}</output>`;

@Component({
  selector: 'scene-button',
  imports: [MkButtonComponent],
  template: `
    <form (submit)="$event.preventDefault(); add('submit')">
      <mk-button #send type="submit" aria-label="Send form" (click)="add('click')">Send</mk-button>
      <mk-button variant="surface" [action]="save" doneLabel="Saved">Save</mk-button>
      <mk-button variant="ghost" (click)="add(send.element.tagName)">Read ref</mk-button>
      <mk-button disabled (press)="add('never')">Off</mk-button>
      ${LOG}
    </form>
  `,
})
class ButtonScene extends Scene {
  save = () => new Promise<void>((done) => setTimeout(done, 400));
}

@Component({
  selector: 'scene-input',
  imports: [MkButtonComponent, MkInputComponent],
  template: `
    <div>
      <mk-input
        #email
        name="email"
        type="email"
        label="Email"
        description="Work address"
        clearable
        (blur)="add('blur')"
        (input)="add('change:' + email.element.value)"
      />
      <mk-input label="Code" [value]="code()" (valueChange)="code.set($event.toUpperCase())" />
      <mk-input label="Broken" error="Enter a name" />
      <mk-button (click)="email.element.value = 'set@by.ref'">Set through ref</mk-button>
      ${LOG}
    </div>
  `,
})
class InputScene extends Scene {
  code = signal('abc');
}

@Component({
  selector: 'scene-toggles',
  imports: [MkButtonComponent, MkCheckboxComponent, MkSwitchComponent],
  template: `
    <form (submit)="submit($event)">
      <mk-checkbox name="terms" required label="Accept terms" description="Needed to continue" />
      <mk-checkbox label="Everything" defaultChecked="indeterminate" />
      <mk-switch name="alerts" label="Alerts" [defaultChecked]="true" />
      <mk-button type="submit">Submit</mk-button>
      <mk-button type="reset">Reset</mk-button>
      ${LOG}
    </form>
  `,
})
class TogglesScene extends Scene {}

@Component({
  selector: 'scene-pickers',
  imports: [MkButtonComponent, MkDatePickerComponent, MkFileUploadComponent, MkPinInputComponent, MkToggleGroupComponent],
  template: `
    <form (submit)="submit($event)">
      <mk-pin-input name="code" label="Code" [length]="4" required (complete)="add('done:' + $event)" />
      <mk-toggle-group label="Style" multiple [items]="styles" (valueChange)="add('style:' + $event.join('+'))" />
      <mk-toggle-group label="Align" required [items]="sides" [value]="align()" (valueChange)="align.set($event)" />
      <mk-date-picker name="day" label="Day" defaultValue="2026-12-24" min="2026-12-10" max="2027-02-20" [weekStart]="1" [isDateDisabled]="closed" (valueChange)="add('day:' + $event)" />
      <mk-date-picker label="Empty" description="Any day" />
      <mk-file-upload name="files" label="Files" [maxFiles]="2" [maxSize]="1000" [accept]="['.txt', 'image/*']" (filesChange)="names($event)" />
      <mk-button type="submit">Submit</mk-button>
      <mk-button type="reset">Reset</mk-button>
      ${LOG}
    </form>
  `,
})
class PickersScene extends Scene {
  readonly styles = STYLES;
  readonly sides = [{ value: 'left', label: 'Left' }, { value: 'right', label: 'Right' }];
  readonly align = signal(['left']);
  readonly closed = (date: string) => date === '2026-12-25';
  names(files: File[]): void {
    this.add('files:' + (files.map((file) => file.name).join('+') || 'none'));
  }
}

@Component({
  selector: 'scene-fields',
  imports: [MkButtonComponent, MkNumberInputComponent, MkRadioGroupComponent, MkSliderComponent, MkTextareaComponent],
  template: `
    <form (submit)="submit($event)">
      <mk-textarea name="note" label="Note" description="For the kitchen" [maxLength]="60" defaultValue="Hi" />
      <mk-textarea label="Reply" error="Write something" />
      <mk-radio-group name="plan" label="Plan" required [items]="plans" (valueChange)="add($event)" />
      <mk-radio-group label="Fixed" [items]="plans" value="free" (valueChange)="add('fixed:' + $event)" />
      <mk-slider name="volume" label="Volume" showValue [step]="5" [defaultValue]="40" [formatValue]="percent" (valueCommit)="add('commit:' + $event)" />
      <mk-number-input name="guests" label="Guests" [min]="1" [max]="12" [value]="guests()" (valueChange)="guests.set($event)" />
      <mk-number-input name="price" label="Price" [step]="0.1" [defaultValue]="0.1" decimalSeparator="," />
      <mk-button type="submit">Submit</mk-button>
      <mk-button type="reset">Reset</mk-button>
      ${LOG}
      <output data-testid="guests">{{ guests() }}</output>
    </form>
  `,
})
class FieldsScene extends Scene {
  readonly plans = PLANS;
  readonly guests = signal<number | null>(2);
  readonly percent = (value: number) => `${value}%`;
}

@Component({
  selector: 'scene-select',
  imports: [MkButtonComponent, MkSelectComponent],
  template: `
    <form (submit)="submit($event)">
      <mk-select name="fruit" label="Fruit" [items]="fruit" (valueChange)="add($event)" />
      <button type="button">After</button>
      <mk-button type="submit">Submit</mk-button>
      <mk-button type="reset">Reset</mk-button>
      ${LOG}
      <div data-testid="clip" style="height: 60px; overflow: auto; margin-top: 20px">
        <mk-select aria-label="Clipped" [items]="fruit" />
      </div>
      <div style="position: absolute; bottom: 8px">
        <mk-select aria-label="At the bottom" [items]="fruit" />
      </div>
    </form>
  `,
})
class SelectScene extends Scene {}

@Component({
  selector: 'scene-combobox',
  imports: [MkComboboxComponent],
  template: `
    <div>
      <mk-combobox label="Fruit" [items]="fruit" (valueChange)="add($event || 'empty')" />
      <button type="button">After</button>
      ${LOG}
    </div>
  `,
})
class ComboboxScene extends Scene {}

@Component({
  selector: 'scene-menu',
  imports: [MkButtonComponent, MkDropdownMenuComponent, MkTriggerDirective],
  template: `
    <div>
      <mk-dropdown-menu [items]="items" (select)="add($event.id)">
        <mk-button mkTrigger>Actions</mk-button>
      </mk-dropdown-menu>
      <button type="button">After</button>
      <mk-dropdown-menu [items]="submenuItems" (select)="add($event.id)">
        <mk-button mkTrigger>More options</mk-button>
      </mk-dropdown-menu>
      ${LOG}
    </div>
  `,
})
class MenuScene extends Scene {
  items: MkMenuEntry[] = [
    { type: 'label', label: 'Project' },
    { id: 'edit', label: 'Edit', shortcut: 'E' },
    { id: 'archive', label: 'Archive', disabled: true },
    { type: 'separator' },
    { id: 'delete', label: 'Delete', destructive: true, onSelect: () => this.add('own') },
  ];
  submenuItems: MkMenuEntry[] = SUBMENU_ITEMS;
}

@Component({
  selector: 'scene-popover',
  imports: [MkButtonComponent, MkPopoverComponent, MkSelectComponent, MkSlotDirective, MkTriggerDirective],
  template: `
    <div>
      <mk-popover>
        <mk-button mkTrigger>Filters</mk-button>
        <ng-template mkSlot="content" let-close="close">
          <div>
            <mk-select label="Fruit" [items]="fruit" />
            <button type="button" (click)="close()">Done</button>
          </div>
        </ng-template>
      </mk-popover>
      <mk-popover>
        <button type="button" mkTrigger>Plain text trigger</button>
        Text only
      </mk-popover>
      <button type="button">After</button>
    </div>
  `,
})
class PopoverScene extends Scene {}

@Component({
  selector: 'scene-tooltip',
  imports: [MkButtonComponent, MkTooltipDirective],
  template: `
    <div style="overflow: hidden; height: 40px">
      <mk-button mkTooltip="Copies the link" [tooltipOpenDelayMs]="50">Copy</mk-button>
    </div>
  `,
})
class TooltipScene extends Scene {}

@Component({
  selector: 'scene-dialog',
  imports: [
    MkButtonComponent,
    MkDialogComponent,
    MkInputComponent,
    MkSelectComponent,
    MkSlotDirective,
    MkTriggerDirective,
  ],
  template: `
    <div style="height: 1600px">
      <mk-dialog
        title="Invite a teammate"
        description="They get an email."
        (openChange)="$event && add('true:')"
        (closed)="add('false:' + $event)"
      >
        <mk-button mkTrigger>Invite</mk-button>
        <ng-template mkSlot="content">
          <mk-input label="Email" />
          <mk-select label="Role" [items]="fruit" />
          <mk-button variant="surface" (click)="copy()">Copy link</mk-button>
        </ng-template>
        <ng-template mkSlot="footer" let-close="close">
          <mk-button (click)="close()">Send invite</mk-button>
        </ng-template>
      </mk-dialog>
      ${LOG}
    </div>
  `,
})
class DialogScene extends Scene {
  copy(): void {
    toast('Link copied', { durationMs: 0 });
  }
}

@Component({
  selector: 'scene-locked',
  imports: [MkDialogComponent, MkInputComponent, MkSlotDirective],
  template: `
    <div>
      <mk-dialog [open]="true" title="Unsaved changes" (closed)="add($event)">
        <ng-template mkSlot="content"><mk-input label="Name" /></ng-template>
      </mk-dialog>
      ${LOG}
    </div>
  `,
})
class LockedScene extends Scene {}

@Component({
  selector: 'scene-tabs',
  imports: [MkTabsComponent],
  template: `
    <div>
      <mk-tabs label="Account" [items]="account" />
      <mk-tabs label="Manual" activationMode="manual" [items]="manual" />
    </div>
  `,
})
class TabsScene extends Scene {
  account = [
    { value: 'one', label: 'One', content: 'First panel' },
    { value: 'two', label: 'Two', content: 'Second panel', disabled: true },
    { value: 'three', label: 'Three', content: 'Third panel' },
  ];
  manual = [
    { value: 'a', label: 'A', content: 'Panel A' },
    { value: 'b', label: 'B', content: 'Panel B' },
  ];
}

@Component({
  selector: 'scene-toast',
  imports: [MkButtonComponent],
  template: `
    <div>
      <mk-button (click)="short()">Short</mk-button>
      <mk-button (click)="archive()">With action</mk-button>
      <mk-button (click)="upload()">Promise</mk-button>
      ${LOG}
    </div>
  `,
})
class ToastScene extends Scene {
  short(): void {
    toast.success('Saved', { durationMs: 600 });
  }
  archive(): void {
    toast('Archived', { durationMs: 0, action: { label: 'Undo', onClick: () => this.add('undo') } });
  }
  upload(): void {
    const work = new Promise((_, fail) => setTimeout(() => fail(new Error('no')), 200));
    toast
      .promise(work, { loading: 'Uploading', success: 'Uploaded', error: 'Upload failed' })
      .catch(() => this.add('rejected'));
  }
}

@Component({
  selector: 'scene-display',
  imports: [
    MkAlertComponent,
    MkAvatarComponent,
    MkBadgeComponent,
    MkButtonComponent,
    MkCardComponent,
    MkEmptyStateComponent,
    MkProgressComponent,
    MkSeparatorComponent,
    MkSkeletonComponent,
    MkSlotDirective,
    MkSpinnerComponent,
  ],
  template: `
    <div style="display: flex; flex-direction: column; gap: 20px; max-width: 640px; padding: 24px">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
        <mk-badge tone="neutral">Neutral</mk-badge>
        <mk-badge tone="accent">Accent</mk-badge>
        <mk-badge tone="success">Success</mk-badge>
        <mk-badge tone="warning">Warning</mk-badge>
        <mk-badge tone="danger">Danger</mk-badge>
      </div>

      <mk-card title="Release notes" description="Version 0.2 highlights" [headingLevel]="2">
        <ng-template mkSlot="actions">
          <mk-button variant="surface" size="sm" (click)="add('edit')">Edit</mk-button>
        </ng-template>
        <p style="margin: 0">Display components share one DOM contract across React, Vue, and Angular.</p>
        <ng-template mkSlot="footer">
          <mk-button size="sm" (click)="add('publish')">Publish</mk-button>
        </ng-template>
      </mk-card>

      <div style="display: flex; align-items: center; gap: 12px">
        <mk-avatar name="Ada Lovelace" size="sm" />
        <mk-avatar name="Grace Hopper" [src]="validAvatar" size="md" />
        <mk-avatar name="Alan Turing" [src]="brokenAvatar" size="lg" />
        <mk-spinner />
      </div>

      <div style="display: flex; flex-direction: column; gap: 10px">
        <mk-alert tone="info" title="Heads up">Sync runs automatically every hour.</mk-alert>
        <mk-alert tone="success" title="Saved">All changes are published.</mk-alert>
        <mk-alert tone="warning" title="Check settings">Two webhooks need attention.</mk-alert>
        <mk-alert tone="danger" title="Payment failed" closable (close)="add('closed')">
          Update your billing details to continue.
          <ng-template mkSlot="action">
            <mk-button variant="surface" size="sm" (click)="add('retry')">Retry</mk-button>
          </ng-template>
        </mk-alert>
      </div>

      <div style="display: flex; flex-direction: column; gap: 12px">
        <mk-progress label="Upload" [value]="64" valueText="64%" />
        <mk-progress label="Syncing" />
      </div>

      <div style="display: flex; align-items: center; gap: 14px">
        <mk-skeleton shape="circle" />
        <div style="flex: 1; display: flex; flex-direction: column; gap: 8px">
          <mk-skeleton shape="text" [lines]="3" />
        </div>
        <mk-skeleton shape="rect" [width]="120" [height]="44" />
      </div>

      <mk-empty-state title="No projects" description="Create one to get started." [headingLevel]="3">
        <ng-template mkSlot="icon">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
            <rect x="3" y="5" width="14" height="11" rx="2" />
            <path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" />
          </svg>
        </ng-template>
        <ng-template mkSlot="action">
          <mk-button size="sm" (click)="add('create')">New project</mk-button>
        </ng-template>
      </mk-empty-state>

      <div style="display: flex; flex-direction: column; gap: 12px">
        <mk-separator />
        <mk-separator label="Or" />
        <mk-separator [decorative]="false" />
        <div style="display: flex; align-items: center; gap: 12px; block-size: 20px">
          <span>Start</span>
          <mk-separator orientation="vertical" [decorative]="false" />
          <span>End</span>
        </div>
      </div>

      ${LOG}
    </div>
  `,
})
class DisplayScene extends Scene {
  readonly validAvatar =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="%230062D6"/><text x="32" y="40" font-family="sans-serif" font-size="24" fill="white" text-anchor="middle">GH</text></svg>';
  readonly brokenAvatar = 'data:image/png;base64,invalid';
}

@Component({
  selector: 'scene-navigation',
  imports: [MkAccordionComponent, MkBreadcrumbComponent, MkPaginationComponent, MkPartDirective, MkSlotDirective, MkStepperComponent],
  template: `
    <div style="display: flex; flex-direction: column; gap: 24px; max-width: 640px; padding: 16px">
      <mk-accordion
        id="faq"
        [headingLevel]="2"
        [defaultValue]="['one']"
        [items]="accordionItems"
        (valueChange)="add('acc:' + $event.join('+'))"
      />

      <mk-accordion
        multiple
        [value]="openMulti()"
        [items]="multiItems"
        (valueChange)="openMulti.set($event); add('multi:' + $event.join('+'))"
      >
        <ng-template mkSlot="m2"><a href="#more" style="color: inherit">Read more</a></ng-template>
      </mk-accordion>

      <mk-breadcrumb [items]="breadcrumbItems" [maxItems]="3">
        <ng-template mkSlot="link" let-item="item" let-props="props">
          <a [mkPart]="props" data-custom-link="true">{{ item.label }}</a>
        </ng-template>
      </mk-breadcrumb>

      <mk-pagination
        [totalItems]="120"
        [pageSize]="10"
        [defaultPage]="2"
        (pageChange)="add('page:' + $event)"
      />

      <mk-pagination
        aria-label="Linked pagination"
        [totalItems]="50"
        [pageSize]="10"
        [page]="page()"
        [getHref]="hrefFor"
        (pageChange)="page.set($event); add('linked:' + $event)"
      />

      <mk-stepper [steps]="steps" [current]="1" (stepClick)="add('step:' + $event.index + ':' + $event.step.id)" />

      <mk-stepper aria-label="Vertical progress" orientation="vertical" [steps]="steps" [current]="2" />

      ${LOG}
    </div>
  `,
})
class NavigationScene extends Scene {
  readonly openMulti = signal(['m1']);
  readonly page = signal(3);
  readonly hrefFor = (num: number) => `#page-${num}`;
  readonly accordionItems = [
    { value: 'one', title: 'Shipping', content: 'Orders ship within two days.' },
    { value: 'two', title: 'Unavailable', content: 'Hidden disabled section.', disabled: true },
    { value: 'three', title: 'Returns', content: 'Returns are free for 30 days.' },
  ];
  readonly multiItems = [
    { value: 'm1', title: 'First multi', content: 'First open content.' },
    { value: 'm2', title: 'Second multi' },
  ];
  readonly breadcrumbItems = [
    { label: 'Home', href: '#home', onClick: () => this.add('home') },
    { label: 'Docs', href: '#docs' },
    { label: 'Components', href: '#components' },
    { label: 'Navigation', href: '#navigation' },
    { label: 'Breadcrumb' },
  ];
  readonly steps = [
    { id: 'account', label: 'Account', description: 'Basic details' },
    { id: 'billing', label: 'Billing', description: 'Payment method' },
    { id: 'review', label: 'Review', description: 'Confirm order' },
  ];
}

@Component({
  selector: 'scene-table',
  imports: [MkTableComponent],
  template: `
    <div style="display: flex; flex-direction: column; gap: 24px; max-width: 640px; padding: 16px">
      <mk-table
        caption="Inventory"
        [columns]="columns"
        [rows]="items"
        [rowKey]="rowKey"
        [selectedKeys]="selected()"
        (selectedKeysChange)="onSelect($event)"
        (sortChange)="onSort($event)"
      />

      <mk-table
        caption="Metrics"
        [columns]="wideColumns"
        [rows]="wideRows"
        [rowKey]="rowKey"
        style="max-inline-size: 320px; max-block-size: 180px"
        (selectedKeysChange)="add('metrics:' + $event.length)"
      />

      <mk-table
        caption="Empty inventory"
        [columns]="columns"
        [rows]="[]"
        [rowKey]="rowKey"
        empty="Nothing in stock"
      />

      <mk-table
        caption="Loading inventory"
        [columns]="columns"
        [rows]="[]"
        [rowKey]="rowKey"
        loading
      />

      <mk-table
        id="by-position"
        aria-label="By position"
        [columns]="columns"
        [rows]="items"
        [rowKey]="position"
        [defaultSelectedKeys]="['0']"
      />

      ${LOG}
    </div>
  `,
})
class TableScene extends Scene {
  readonly selected = signal(['r1']);
  readonly items = [
    { id: 'r1', name: 'Notebook', qty: 100, status: 'In stock' },
    { id: 'r2', name: 'Pencil', qty: 12, status: 'Low' },
    { id: 'r3', name: 'Eraser', qty: 5, status: 'In stock' },
  ];
  readonly columns: MkTableColumn<any>[] = [
    { id: 'name', header: 'Item', accessor: (r) => r.name, sortable: true },
    { id: 'qty', header: 'Quantity', accessor: (r) => r.qty, sortable: true, align: 'end' },
    { id: 'status', header: 'Status', accessor: (r) => r.status },
  ];
  readonly wideRows = Array.from({ length: 8 }, (_, idx) => ({
    id: `m-${idx}`,
    service: `Service ${idx + 1}`,
    region: 'us-east-1',
    requests: (idx + 1) * 1250,
    latency: `${20 + idx * 5} ms`,
    uptime: '99.98%',
  }));
  readonly wideColumns: MkTableColumn<any>[] = [
    { id: 'service', header: 'Service', accessor: (r) => r.service },
    { id: 'region', header: 'Region', accessor: (r) => r.region },
    { id: 'requests', header: 'Requests', accessor: (r) => r.requests, align: 'end' },
    { id: 'latency', header: 'Latency', accessor: (r) => r.latency, align: 'end' },
    { id: 'uptime', header: 'Uptime', accessor: (r) => r.uptime, align: 'end' },
  ];
  readonly rowKey = (r: { id: string }) => r.id;
  readonly position = (_: unknown, index: number) => String(index);
  onSort(next: SortState): void {
    this.add(`sort:${next.columnId ?? 'none'}:${next.direction ?? 'none'}`);
  }
  onSelect(keys: string[]): void {
    this.selected.set(keys);
    this.add(`sel:${keys.join(',')}`);
  }
}

@Component({
  selector: 'scene-alertdialog',
  imports: [MkAlertDialogComponent, MkButtonComponent, MkTriggerDirective],
  template: `
    <div>
      <mk-alert-dialog
        title="Delete this project?"
        description="Its files are removed for good."
        confirmLabel="Delete"
        destructive
        [action]="remove"
        [onError]="report"
        (openChange)="$event && add('true:')"
        (closed)="add('false:' + $event)"
      >
        <mk-button mkTrigger>Delete project</mk-button>
      </mk-alert-dialog>
      ${LOG}
    </div>
  `,
})
class AlertDialogScene extends Scene {
  private fails = true;
  readonly report = (error: unknown) => this.add((error as Error).message);
  readonly remove = () =>
    new Promise<void>((resolve, reject) =>
      setTimeout(() => {
        if (this.fails) reject(new Error('offline'));
        else resolve();
        this.fails = false;
      }, 300)
    );
}

@Component({
  selector: 'scene-sheet',
  imports: [MkButtonComponent, MkDialogComponent, MkInputComponent, MkSheetComponent, MkSlotDirective, MkTriggerDirective],
  template: `
    <div style="height: 1600px">
      @for (side of sides; track side) {
        <mk-sheet
          [side]="side"
          [title]="'Filters ' + side"
          description="Narrow the list."
          (openChange)="$event && add('true:')"
          (closed)="add('false:' + $event)"
        >
          <mk-button mkTrigger>Open {{ side }}</mk-button>
          <ng-template mkSlot="content">
            <mk-input label="Name" />
            @if (side === 'end') {
              <div style="height: 1200px">Long content</div>
            }
          </ng-template>
          <ng-template mkSlot="footer" let-close="close">
            <mk-button (click)="close()">Apply</mk-button>
          </ng-template>
        </mk-sheet>
      }
      <mk-sheet side="bottom" title="Places" [detents]="heights" (detentChange)="add('detent:' + $event)" (openChange)="add('places:' + $event)">
        <mk-button mkTrigger>Open places</mk-button>
        Nearby
      </mk-sheet>
      <mk-dialog size="full" title="Whole screen"><mk-button mkTrigger>Open full</mk-button></mk-dialog>
      ${LOG}
    </div>
  `,
})
class SheetScene extends Scene {
  readonly sides = ['start', 'end', 'top', 'bottom'] as const;
  readonly heights = [0.4, 0.8];
}

@Component({
  selector: 'scene-contextmenu',
  imports: [MkContextMenuComponent],
  template: `
    <div>
      <mk-context-menu [items]="menu" (itemSelect)="add($event.id)">
        <div style="width: 400px; height: 200px; padding: 20px; border: 1px solid">
          <a href="#opened" style="color: inherit">report.pdf</a>
        </div>
      </mk-context-menu>
      <mk-context-menu [items]="submenuItems" label="File options" (itemSelect)="add($event.id)">
        <div data-testid="submenu-area" style="width: 400px; height: 120px; margin-top: 16px; padding: 20px; border: 1px solid">
          <button type="button">folder.zip</button>
        </div>
      </mk-context-menu>
      <button type="button">After</button>
      ${LOG}
    </div>
  `,
})
class ContextMenuScene extends Scene {
  readonly menu = FILE_MENU;
  readonly submenuItems = SUBMENU_ITEMS;
}

@Component({
  selector: 'scene-hovercard',
  imports: [MkHoverCardComponent, MkSlotDirective, MkTriggerDirective],
  template: `
    <div style="padding: 40px">
      <mk-hover-card [openDelayMs]="100" [closeDelayMs]="150">
        <a mkTrigger href="#ada">Ada Lovelace</a>
        <ng-template mkSlot="content">Wrote the first program. <a href="#more">Read more</a></ng-template>
      </mk-hover-card>
      <button type="button">After</button>
    </div>
  `,
})
class HoverCardScene extends Scene {}

@Component({
  selector: 'scene-command',
  imports: [MkButtonComponent, MkCommandPaletteComponent, MkInputComponent, MkTriggerDirective],
  template: `
    <div>
      <mk-command-palette [items]="commands" hotkey="Mod+K" (select)="add($event.id)">
        <mk-button mkTrigger>Find a command</mk-button>
      </mk-command-palette>
      <mk-input label="Title" />
      ${LOG}
    </div>
  `,
})
class CommandScene extends Scene {
  readonly commands = COMMANDS;
}

@Component({
  selector: 'scene-bars',
  imports: [
    MkBackButtonComponent, MkListComponent, MkListItemComponent, MkNavigationBarComponent, MkScrollEdgeComponent,
    MkSearchFieldComponent, MkSlotDirective, MkSwitchComponent, MkTabBarComponent, MkToolbarComponent,
  ],
  template: `
    <div data-testid="scroller" style="block-size: 460px; inline-size: 390px; max-inline-size: 100%; overflow: auto; margin: auto">
      <mk-navigation-bar title="Library" subtitle="12 albums" largeTitle [headingLevel]="2">
        <ng-template mkSlot="leading"><mk-back-button label="Home" (click)="add('back')" /></ng-template>
        <ng-template mkSlot="trailing"><button style="background: none; color: inherit" (click)="add('add')">Add</button></ng-template>
        <ng-template mkSlot="below">
          <mk-search-field cancelable [value]="query()" (valueChange)="query.set($event)" (submitted)="add('find:' + $event)" (cancelled)="add('cancel')" />
        </ng-template>
      </mk-navigation-bar>
      <mk-list header="Recent" footer="From the last month">
        <li mk-list-item title="Wi-Fi" value="Office" pressable [chevron]="true" (press)="add('wifi')">
          <ng-template mkSlot="icon"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></ng-template>
        </li>
        <li mk-list-item title="Airplane mode">
          <ng-template mkSlot="icon"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></ng-template>
          <ng-template mkSlot="action"><mk-switch aria-label="Airplane mode" /></ng-template>
        </li>
        <li mk-list-item title="Manual" description="Opens in the browser" href="#manual"></li>
        <li mk-list-item title="Off" disabled pressable (press)="add('never')"></li>
        <li mk-list-item title="Reset" destructive pressable (press)="add('reset')"></li>
      </mk-list>
      @for (row of rows; track row) {
        <p>Row {{ row }}</p>
      }
      <div style="position: sticky; inset-block-end: 12px; z-index: 20; display: grid; gap: 12px">
        <mk-toolbar aria-label="Editing" [items]="tools" (select)="add($event)">
          <ng-template mkSlot="icon"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></ng-template>
        </mk-toolbar>
        <mk-tab-bar aria-label="Main" [items]="tabs" [value]="tab()" (valueChange)="tab.set($event); add($event)" (reselect)="add('again:' + $event)">
          <ng-template mkSlot="icon"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></ng-template>
          <ng-template mkSlot="action"><button aria-label="Search all" style="background: none; color: inherit" (click)="add('search')"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></button></ng-template>
        </mk-tab-bar>
      </div>
      <mk-scroll-edge side="bottom" [size]="90" />
      ${LOG}
    </div>
  `,
})
class BarsScene extends Scene {
  readonly rows = [1, 2, 3, 4, 5, 6, 7, 8];
  readonly tab = signal('home');
  readonly query = signal('');
  readonly tools: MkToolbarEntry[] = [
    [
      { id: 'undo', label: 'Undo', icon: true },
      { id: 'redo', label: 'Redo', icon: true, disabled: true },
      { id: 'bold', label: 'Bold', icon: true, pressed: true },
    ],
    'spacer',
    [{ id: 'done', label: 'Done' }],
  ];
  readonly tabs: MkTabBarItem[] = [
    { value: 'home', label: 'Home', icon: true },
    { value: 'new', label: 'New', icon: true, badge: 3 },
    { value: 'radio', label: 'Radio', icon: true },
    { value: 'off', label: 'Off', icon: true, disabled: true },
  ];
}

@Component({
  selector: 'scene-tab-bars',
  imports: [MkSlotDirective, MkTabBarComponent],
  template: `
    <div style="display: grid; gap: 20px">
      @for (variant of variants; track variant) {
        <mk-tab-bar [aria-label]="variant" [variant]="variant" [floating]="floating" [items]="items" [defaultValue]="at" actionLabel="Create"
          (valueChange)="add(variant + ':' + $event)" (reselect)="add('again:' + $event)" (action)="add(variant + ':create')">
          <ng-template mkSlot="icon"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></ng-template>
          @if (variant === 'notch' || variant === 'bump' || beside) {
            <ng-template mkSlot="action"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></ng-template>
          }
        </mk-tab-bar>
      }
      ${LOG}
      @if (fixed) {
        <div style="height: 1400px"></div>
        <mk-tab-bar aria-label="fixed" variant="notch" fixed minimizeOnScroll [floating]="floating" [items]="items" actionLabel="Add">
          <ng-template mkSlot="icon"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></ng-template>
          <ng-template mkSlot="action"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></ng-template>
        </mk-tab-bar>
      }
    </div>
  `,
})
class TabBarsScene extends Scene {
  readonly variants = ['line', 'pill', 'swap', 'expand', 'curve', 'notch', 'bump'] as const;
  readonly beside = params.has('beside');
  readonly floating = params.has('floating');
  readonly fixed = params.has('fixed');
  readonly at = params.get('at') ?? undefined;
  readonly items: MkTabBarItem[] = [
    { value: 'home', label: 'Home', icon: true },
    { value: 'search', label: 'Search', icon: true },
    { value: 'inbox', label: 'Inbox', icon: true, badge: 120, badgeLabel: '120 unread' },
    { value: 'me', label: 'Profile', icon: true, badge: true, badgeLabel: 'Updated' },
  ];
}

@Component({
  selector: 'scene-sidebar',
  imports: [MkButtonComponent, MkSearchFieldComponent, MkSidebarComponent, MkSlotDirective],
  template: `
    <mk-sidebar label="Sections" style="--mk-sidebar-height: 480px" defaultValue="all" [groups]="groups" [(open)]="open" (valueChange)="add($event)">
      <ng-template mkSlot="header"><mk-search-field aria-label="Find a section" /></ng-template>
      <ng-template mkSlot="footer"><mk-button variant="ghost">Settings</mk-button></ng-template>
      <ng-template mkSlot="icon"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="14" height="11" rx="2" /><path d="M7 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M3 9h14" /></svg></ng-template>
      <div style="padding: 16px">
        <mk-button variant="surface" (click)="open = !open">Toggle sidebar</mk-button>
        ${LOG}
      </div>
    </mk-sidebar>
  `,
})
class SidebarScene extends Scene {
  open = true;
  readonly groups: MkSidebarGroup[] = [
    { items: [{ value: 'all', label: 'All notes', badge: 24, icon: true }, { value: 'shared', label: 'Shared', icon: true }] },
    { label: 'Folders', collapsible: true, items: [{ value: 'work', label: 'Work' }, { value: 'old', label: 'Old', disabled: true }, { value: 'home', label: 'Home' }] },
    { label: 'Tags', collapsible: true, defaultCollapsed: true, items: [{ value: 'red', label: 'Red' }] },
  ];
}

@Component({
  selector: 'scene-actions',
  imports: [MkActionSheetComponent, MkButtonComponent, MkChipComponent, MkSlotDirective, MkSwipeActionsComponent, MkTriggerDirective],
  template: `
    <div style="display: flex; flex-direction: column; gap: 24px; max-width: 480px; padding: 16px">
      <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
        <mk-chip>Static</mk-chip>
        <mk-chip
          [selected]="designSelected()"
          (selectedChange)="designSelected.set($event); add('design:' + $event)"
        >
          Design
        </mk-chip>
        <mk-chip
          [selected]="filterSelected()"
          (selectedChange)="filterSelected.set($event); add('filter:' + $event)"
          (remove)="add('remove:Filter')"
        >
          <ng-template mkSlot="icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <circle cx="8" cy="8" r="5" />
            </svg>
          </ng-template>
          Filter
        </mk-chip>
        <mk-chip (remove)="add('remove:Removable')">Removable</mk-chip>
        <mk-chip disabled (selectedChange)="add('never')" (remove)="add('never')">Disabled</mk-chip>
      </div>

      <div role="list" style="display: flex; flex-direction: column; border-radius: 16px; overflow: hidden">
        <div role="listitem">
          <mk-swipe-actions
            data-testid="swipe-row-1"
            [leading]="leading1"
            [trailing]="trailing1"
            (openChange)="add('row1:' + ($event ?? 'closed'))"
          >
            <div style="padding: 18px 16px">First swipe row</div>
          </mk-swipe-actions>
        </div>
        <div role="listitem">
          <mk-swipe-actions
            data-testid="swipe-row-2"
            [open]="row2Open()"
            [leading]="leading2"
            [trailing]="trailing2"
            (openChange)="row2Open.set($event); add('row2:' + ($event ?? 'closed'))"
          >
            <div style="padding: 18px 16px">Second swipe row</div>
          </mk-swipe-actions>
        </div>
      </div>

      <mk-action-sheet
        title="Photo options"
        description="Choose what to do with this photo."
        [items]="sheetItems"
        (itemSelect)="add('sheet:' + $event)"
        (openChange)="onSheetOpen($event)"
        (closed)="add('sheetOpen:false:' + $event)"
      >
        <mk-button mkTrigger>Open choices</mk-button>
      </mk-action-sheet>

      ${LOG}
    </div>
  `,
})
class ActionsScene extends Scene {
  readonly designSelected = signal(true);
  readonly filterSelected = signal(false);
  readonly row2Open = signal<SwipeActionsOpen>(null);
  readonly leading1: SwipeActionRef[] = [{ id: 'pin', label: 'Pin', onAction: () => this.add('action:pin') }];
  readonly trailing1: SwipeActionRef[] = [
    { id: 'archive', label: 'Archive', onAction: () => this.add('action:archive') },
    { id: 'delete', label: 'Delete', destructive: true, onAction: () => this.add('action:delete') },
  ];
  readonly leading2: SwipeActionRef[] = [{ id: 'read', label: 'Read', onAction: () => this.add('action:read') }];
  readonly trailing2: SwipeActionRef[] = [{ id: 'mute', label: 'Mute', onAction: () => this.add('action:mute') }];
  readonly sheetItems: ActionSheetItemRef[] = [
    { id: 'share', label: 'Share' },
    { id: 'disabled', label: 'Unavailable', disabled: true },
    { id: 'delete', label: 'Delete photo', destructive: true },
  ];
  onSheetOpen(open: boolean): void {
    if (open) this.add('sheetOpen:true:');
  }
}

@Component({
  selector: 'scene-feedback',
  imports: [MkButtonComponent, MkNotificationComponent, MkPageControlComponent, MkPullToRefreshComponent, MkSlotDirective],
  template: `
    <div style="display: flex; flex-direction: column; gap: 24px; max-width: 480px; padding: 16px">
      <div style="display: flex; flex-direction: column; align-items: flex-start; gap: 12px">
        <mk-page-control
          aria-label="Onboarding pages"
          [count]="5"
          [defaultPage]="1"
          (pageChange)="add('pc:' + $event)"
        />
        <mk-page-control
          aria-label="Gallery pages"
          [count]="12"
          [page]="galleryPage()"
          (pageChange)="galleryPage.set($event); add('gallery:' + $event)"
        />
      </div>

      <mk-pull-to-refresh
        data-testid="ptr-area"
        [onRefresh]="handleRefresh"
        style="height: 200px; border-radius: 16px; border: 1px solid rgba(128,128,128,0.25)"
      >
        <div style="height: 360px; padding: 16px">
          <p style="margin: 0">Pull down to refresh ({{ refreshCount() }})</p>
        </div>
      </mk-pull-to-refresh>

      <div style="display: flex; gap: 8px">
        <mk-button (click)="bannerOpen.set(true)">Show banner</mk-button>
        <mk-button variant="surface" (click)="timedOpen.set(true)">Show timed</mk-button>
      </div>

      <mk-notification
        [(open)]="bannerOpen"
        title="New message"
        description="Dinner at 7?"
        time="Now"
        [durationMs]="0"
        (press)="add('notif:press')"
      >
        <ng-template mkSlot="icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </ng-template>
      </mk-notification>

      <mk-notification
        [(open)]="timedOpen"
        title="Timed update"
        description="Closes automatically."
        [durationMs]="1200"
      />

      ${LOG}
    </div>
  `,
})
class FeedbackScene extends Scene {
  readonly galleryPage = signal(5);
  readonly refreshCount = signal(0);
  readonly bannerOpen = signal(false);
  readonly timedOpen = signal(false);
  readonly handleRefresh = async () => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const next = this.refreshCount() + 1;
    this.refreshCount.set(next);
    this.add(`refresh:${next}`);
  };
}

@Component({
  selector: 'scene-wheel',
  imports: [MkButtonComponent, MkWheelDatePickerComponent, MkWheelPickerComponent],
  template: `
    <div style="display: flex; flex-direction: column; gap: 20px; max-width: 420px; padding: 16px">
      <mk-wheel-picker
        aria-label="Grocery wheel"
        [columns]="columns"
        [defaultValue]="{ amount: '1', fruit: 'apple' }"
        (valueChange)="add('w:' + $event['amount'] + '-' + $event['fruit'])"
      />
      <div style="display: flex; align-items: center; gap: 12px">
        <mk-wheel-picker
          aria-label="Controlled wheel"
          [columns]="numCols"
          [value]="controlled()"
          (valueChange)="setControlled($event)"
        />
        <mk-button variant="surface" (click)="controlled.set({ n: '8' })">Set to 8</mk-button>
      </div>
      <mk-wheel-date-picker
        aria-label="Event date"
        mode="date"
        locale="en-US"
        defaultValue="2026-01-31"
        min="2026-01-01"
        max="2026-12-31"
        (valueChange)="add('d:' + $event)"
      />
      <mk-wheel-date-picker
        aria-label="Event time 24h"
        mode="time"
        locale="de-DE"
        [minuteStep]="15"
        defaultValue="14:30"
        (valueChange)="add('t:' + $event)"
      />
      <mk-wheel-date-picker
        aria-label="Event time 12h"
        mode="time"
        locale="en-US"
        [minuteStep]="15"
        defaultValue="14:30"
        (valueChange)="add('t12:' + $event)"
      />
      ${LOG}
    </div>
  `,
})
class WheelScene extends Scene {
  readonly controlled = signal<Record<string, string>>({ n: '2' });
  readonly columns = [
    {
      id: 'amount',
      label: 'Amount',
      suffix: 'kg',
      items: Array.from({ length: 10 }, (_, idx) => {
        const v = String(idx + 1);
        return { value: v, label: v, disabled: v === '3' };
      }),
    },
    {
      id: 'fruit',
      label: 'Fruit',
      items: [
        { value: 'apple', label: 'Apple' },
        { value: 'apricot', label: 'Apricot' },
        { value: 'banana', label: 'Banana' },
        { value: 'cherry', label: 'Cherry', disabled: true },
        { value: 'date', label: 'Date' },
        { value: 'elderberry', label: 'Elderberry' },
      ],
    },
  ];
  readonly numCols = [
    {
      id: 'n',
      label: 'Level',
      items: Array.from({ length: 10 }, (_, idx) => ({ value: String(idx + 1), label: String(idx + 1) })),
    },
  ];
  setControlled(next: Record<string, string>): void {
    this.controlled.set({ n: next['n'] ?? '1' });
    this.add(`cw:${next['n']}`);
  }
}

@Component({
  selector: 'scene-chat',
  imports: [MkButtonComponent, MkMessageBarComponent, MkMessageComponent, MkMessageListComponent, MkSlotDirective],
  template: `
    <div style="display: flex; flex-direction: column; gap: 12px; max-width: 420px; padding: 16px">
      <div style="display: flex; gap: 8px">
        <mk-button variant="surface" size="sm" (click)="addMsg()">Add message</mk-button>
        <mk-button variant="surface" size="sm" (click)="typing.set(!typing())">Toggle typing</mk-button>
      </div>
      <mk-message-list
        aria-label="Team chat"
        [typing]="typing()"
        style="display: block; height: 220px; border: 1px solid var(--mk-glass-hairline, var(--mk-solid-border)); border-radius: 18px"
      >
        <mk-message from="other" author="Ada" avatar="A">Hello there</mk-message>
        <mk-message from="other" author="Ada" avatar="A" time="09:40">Want to review the notes?</mk-message>
        <mk-message from="me">Yes, sending them now.</mk-message>
        <mk-message from="me" time="09:41" status="Read">Just pushed the update.</mk-message>
        @for (idx of seeds; track idx) {
          <mk-message [from]="idx % 2 === 0 ? 'other' : 'me'" [author]="idx % 2 === 0 ? 'Ada' : undefined">
            Message line {{ idx + 1 }}
          </mk-message>
        }
        @for (text of extra(); track text) {
          <mk-message from="other" author="Ada">{{ text }}</mk-message>
        }
      </mk-message-list>
      <mk-message-bar placeholder="Write a message" (send)="add('send:' + $event)">
        <ng-template mkSlot="leading">
          <mk-button variant="ghost" size="sm" aria-label="Attach">+</mk-button>
        </ng-template>
      </mk-message-bar>
      <mk-message-bar
        placeholder="Controlled message"
        [value]="draft()"
        (valueChange)="draft.set($event)"
        (send)="add('csend:' + $event); draft.set('')"
      />
      ${LOG}
    </div>
  `,
})
class ChatScene extends Scene {
  readonly typing = signal(false);
  readonly draft = signal('');
  readonly extra = signal<string[]>([]);
  readonly seeds = Array.from({ length: 6 }, (_, idx) => idx);
  addMsg(): void {
    this.extra.update((list) => [...list, `Extra message ${list.length + 1}`]);
  }
}

@Component({
  selector: 'scene-lists',
  imports: [MkButtonComponent, MkColorWellComponent, MkReorderListComponent],
  template: `
    <div style="display: flex; flex-direction: column; gap: 20px; max-width: 420px; padding: 16px">
      <mk-reorder-list aria-label="Priority tasks" [items]="items" (reorder)="add('order:' + $event.join(','))" />
      <div style="display: flex; align-items: center; gap: 16px">
        <mk-color-well label="Accent color" defaultValue="#007AFF" (valueChange)="add('col:' + $event)" />
        <mk-color-well label="Border color" [value]="controlledColor()" (valueChange)="setColor($event)" />
        <mk-button variant="surface" size="sm" (click)="controlledColor.set('#FF3B30')">Set red</mk-button>
        <mk-color-well label="Locked color" defaultValue="#8E8E93" disabled />
      </div>
      ${LOG}
    </div>
  `,
})
class ListsScene extends Scene {
  readonly controlledColor = signal('#34C759');
  readonly items = [
    { id: 'alpha', label: 'Alpha', description: 'First item' },
    { id: 'beta', label: 'Beta', description: 'Second item' },
    { id: 'gamma', label: 'Gamma', description: 'Third item' },
    { id: 'delta', label: 'Delta', description: 'Fourth item' },
  ];
  setColor(hex: string): void {
    this.controlledColor.set(hex);
    this.add(`ccol:${hex}`);
  }
}

@Component({
  selector: 'scene-extras',
  imports: [MkButtonComponent, MkEditMenuComponent, MkFabComponent, MkListIndexComponent, MkSlotDirective, MkTipComponent, MkTriggerDirective],
  template: `
    <div style="display: flex; flex-direction: column; gap: 24px; max-width: 480px; padding: 16px; padding-bottom: 110px">
      <div style="display: flex; flex-wrap: wrap; gap: 16px; align-items: center">
        <mk-fab label="Compose" (press)="add('fab:compose')" />
        <mk-fab label="New note" extended (press)="add('fab:extended')" />
        <mk-fab
          label="Quick actions"
          position="bottom-end"
          [items]="fabItems"
          [open]="fabOpen()"
          (openChange)="fabOpen.set($event); add('fabOpen:' + $event)"
        >
          <ng-template mkSlot="item-icon">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
              <circle cx="10" cy="10" r="6" />
            </svg>
          </ng-template>
        </mk-fab>
        <mk-button variant="surface" (click)="fabOpen.set(!fabOpen())">Toggle FAB</mk-button>
        <mk-button variant="surface" (click)="add('page:clicked')">Page button</mk-button>
      </div>

      <div style="display: flex; gap: 16px; align-items: center">
        <mk-tip
          side="bottom"
          title="Floating tip"
          description="Points at the button above without blocking the page."
          [actions]="tipActions"
          [open]="tipOpen()"
          (openChange)="tipOpen.set($event); add('tipOpen:' + $event)"
        >
          <mk-button mkTrigger variant="surface">Show tip</mk-button>
          <ng-template mkSlot="icon">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <circle cx="16" cy="16" r="12" />
              <path d="M16 14v8M16 10h.01" />
            </svg>
          </ng-template>
        </mk-tip>
      </div>

      <mk-tip
        inline
        title="Sync enabled"
        description="Your notes stay up to date across every device."
        [actions]="inlineActions"
      >
        <ng-template mkSlot="icon">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="16" cy="16" r="12" />
            <path d="M16 14v8M16 10h.01" />
          </svg>
        </ng-template>
      </mk-tip>

      <div data-testid="edit-scroller" tabindex="0" role="region" aria-label="Document" style="max-height: 160px; overflow: auto; padding: 12px; border-radius: 16px; border: 1px solid rgba(128,128,128,0.25)">
        <mk-edit-menu [items]="editItems">
          <p data-testid="selectable-text" style="margin: 64px 0; line-height: 1.6">
            Select part of this sentence to show the edit menu bar above the text.
          </p>
          <p style="margin: 0 0 120px">Extra scrollable content below.</p>
        </mk-edit-menu>
      </div>

      <div style="display: flex; gap: 32px; align-items: flex-start; padding-inline-start: 48px">
        <div>
          <p style="margin: 0 0 8px">Selected: <strong data-testid="index-value">{{ activeLetter() }}</strong></p>
          <div style="display: flex; gap: 40px; align-items: flex-start">
            <mk-list-index
              aria-label="Contacts index"
              [items]="letters"
              [activeId]="activeLetter()"
              style="display: block; height: 380px"
              (select)="activeLetter.set($event); add('idx:' + $event)"
            />
            <mk-list-index
              aria-label="Compact index"
              [items]="letters"
              style="display: block; height: 200px"
              (select)="add('cidx:' + $event)"
            />
          </div>
        </div>
      </div>

      ${LOG}
    </div>
  `,
})
class ExtrasScene extends Scene {
  readonly fabOpen = signal(false);
  readonly tipOpen = signal(false);
  readonly activeLetter = signal('A');
  readonly letters: MkListIndexItem[] = Array.from({ length: 26 }, (_, i) => {
    const ch = String.fromCharCode(65 + i);
    return { id: ch, label: ch };
  });
  readonly fabItems: MkFabItem[] = [
    { id: 'photo', label: 'Photo', icon: true, onSelect: () => this.add('fab:photo') },
    { id: 'note', label: 'Note', icon: true, onSelect: () => this.add('fab:note') },
    { id: 'file', label: 'File', icon: true, onSelect: () => this.add('fab:file') },
  ];
  readonly editItems: MkEditMenuItem[] = [
    { id: 'cut', label: 'Cut', onSelect: () => this.add('edit:cut') },
    { id: 'copy', label: 'Copy', onSelect: () => this.add('edit:copy') },
    { id: 'paste', label: 'Paste', onSelect: () => this.add('edit:paste') },
    { id: 'highlight', label: 'Highlight', onSelect: () => this.add('edit:highlight') },
    { id: 'translate', label: 'Translate', onSelect: () => this.add('edit:translate') },
    { id: 'delete', label: 'Delete', destructive: true, onSelect: () => this.add('edit:delete') },
  ];
  readonly tipActions: MkTipAction[] = [
    { id: 'got-it', label: 'Got it', onSelect: () => { this.tipOpen.set(false); this.add('tip:got-it'); } },
  ];
  readonly inlineActions: MkTipAction[] = [
    { id: 'settings', label: 'Settings', onSelect: () => this.add('tip:settings') },
    { id: 'done', label: 'Done', onSelect: () => this.add('tip:done') },
  ];
}

const scenes: Record<string, Type<Scene>> = {
  button: ButtonScene,
  input: InputScene,
  toggles: TogglesScene,
  fields: FieldsScene,
  pickers: PickersScene,
  display: DisplayScene,
  navigation: NavigationScene,
  table: TableScene,
  select: SelectScene,
  combobox: ComboboxScene,
  menu: MenuScene,
  popover: PopoverScene,
  tooltip: TooltipScene,
  dialog: DialogScene,
  locked: LockedScene,
  tabs: TabsScene,
  toast: ToastScene,
  alertdialog: AlertDialogScene,
  sheet: SheetScene,
  contextmenu: ContextMenuScene,
  hovercard: HoverCardScene,
  command: CommandScene,
  bars: BarsScene,
  tabbars: TabBarsScene,
  sidebar: SidebarScene,
  actions: ActionsScene,
  feedback: FeedbackScene,
  wheel: WheelScene,
  chat: ChatScene,
  lists: ListsScene,
  extras: ExtrasScene,
};
const params = new URLSearchParams(location.search);
const design = params.get('design') ?? 'solid';
if (design === 'glass') enableGlassMotion();
if (params.get('dir') === 'rtl') document.documentElement.dir = 'rtl';

@Component({
  selector: 'app-root',
  imports: [MkToasterComponent, MonokProviderDirective, NgComponentOutlet],
  template: `
    <div
      monokProvider
      [design]="design"
      [preset]="preset"
      [mode]="mode"
      style="background: var(--mk-${design}-canvas); color: var(--mk-${design}-fg-primary)"
    >
      <section><ng-container [ngComponentOutlet]="scene" /></section>
      <mk-toaster />
    </div>
  `,
})
class App {
  readonly scene = scenes[params.get('scene') ?? 'button']!;
  readonly design = design;
  readonly preset = params.get('preset') ?? 'crisp';
  readonly mode = (params.get('mode') as 'light' | 'dark') ?? 'light';
}

// No zone.js: every update has to come from a signal or an Angular event.
document.getElementById('root')!.append(document.createElement('app-root'));
bootstrapApplication(App, { providers: [provideExperimentalZonelessChangeDetection()] }).catch((error) => {
  console.error(error);
});
