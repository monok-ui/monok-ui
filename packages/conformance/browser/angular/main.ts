import '@angular/compiler';
import { Component, provideExperimentalZonelessChangeDetection, signal, type Type } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { bootstrapApplication } from '@angular/platform-browser';
import '@monok-style/styles.css';
import { enableGlassMotion } from '@monok-style/motion';
import {
  MkAccordionComponent, ActionSheet, Alert, AlertDialog, Avatar, BackButton, Badge, Breadcrumb, Button, Card, Checkbox, Chip, ColorWell, Combobox, CommandPalette, ContextMenu, DatePicker, Dialog, DropdownMenu, EditMenu, EmptyState, Fab, FileUpload, HoverCard, Input, List, ListIndex, ListItem, MessageBar, Message, MessageList, NavigationBar, Notification, NumberInput, PageControl, Pagination, PinInput, Popover, Progress, PullToRefresh, RadioGroup, ReorderList, ScrollEdge, SearchField, Select, Separator, Sheet, Sidebar, Skeleton, Slider, SlotDirective, Spinner, Stepper, SwipeActions, Switch, TabBar, PartDirective, Table, Tabs, Textarea, Tip, Toaster, ToggleGroup, Toolbar, TooltipDirective, TriggerDirective, WheelDatePicker, WheelPicker, Theme, toast, type ActionSheetItemRef, type EditMenuItem, type FabItem, type ListIndexItem, type MenuEntry, type TipAction, type SidebarGroup, type TabBarItem, type TableColumn, type ToolbarEntry, type SortState, type SwipeActionRef, type SwipeActionsOpen } from '@monok-style/angular';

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

const FILE_MENU: MenuEntry[] = [
  { id: 'rename', label: 'Rename' },
  { id: 'share', label: 'Share', disabled: true },
  { type: 'separator' },
  { id: 'remove', label: 'Remove', destructive: true },
];

const SUBMENU_ITEMS: MenuEntry[] = [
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
  imports: [Button],
  template: `
    <mk-solid-theme [preset]="preset" [mode]="mode">
      <div
        [class]="'mk-' + design"
        [attr.data-mode]="mode"
        [attr.data-preset]="preset"
        [style.background]="'var(--mk-' + design + '-canvas)'"
        [style.color]="'var(--mk-' + design + '-fg-primary)'"
      >
        <section><ng-container [ngComponentOutlet]="scene" /></section>
        <mk-solid-toaster />
      </div>
    </mk-solid-theme>
  `,
})
class App {
  readonly scene = scenes[params.get('scene') ?? 'button']!;
  readonly design = design;
  readonly preset = (params.get('preset') ?? undefined) as never;
  readonly mode = (params.get('mode') as 'light' | 'dark') ?? 'light';
}

// No zone.js: every update has to come from a signal or an Angular event.
document.getElementById('root')!.append(document.createElement('app-root'));
bootstrapApplication(App, { providers: [provideExperimentalZonelessChangeDetection()] }).catch((error) => {
  console.error(error);
});
